from enum import Enum
import re
import fnmatch
import jmespath
from typing import Any, Iterable

from pydantic import Field, BaseModel

from nomad.config.models.plugins import APIEntryPoint, AppEntryPoint
from nomad.config import config
from nomad.config.models.ui import WidgetPeriodicTable, WidgetTerms, WidgetScatterPlot, WidgetHistogram, Menu, MenuItemTerms, MenuItemHistogram, MenuItemPeriodicTable, MenuItemNestedObject
from nomad.metainfo.elasticsearch_extension import entry_type, schema_separator, Elasticsearch

# Compile the regex once at module load time.
SCHEMA_REGEX = re.compile(r'#[a-zA-Z0-9_.#]+')

# Cache for the entry point apps which are static
app_entry_points_cache = {}
app_cache = {}
app_search_quantity_cache = {}


class SearchQuantity(BaseModel):
    quantity: str = Field(description='Name of the search quantity.')
    quantity_normalized: str = Field(
        ...,
        description="The name of the quantity normalized for queries.",
        exclude=True
    )
    description: str | None = Field(
        None, description='Description of the search quantity.'
    )
    type: str | None = Field(None, description='Type of the search quantity.')
    unit: str | None = Field(None, description='Unit of the search quantity.')
    shape: str | None = Field(None, description='Shape of the search quantity.')
    aliases: list[str] | None = Field(
        None, description='Aliases for the search quantity.'
    )
    aggregatable: bool = Field(
        False, description='Whether the search quantity is aggregatable.'
    )
    dynamic: bool = Field(False, description='Whether the search quantity is dynamic.')
    repeats: bool = Field(False, description='Whether the search quantity repeats.')
    nested: bool = Field(
        False, description='Whether the search quantity is inside a nested object.'
    )


class SearchQuantityQuery(BaseModel):
    input: str | None = Field(None, description='The input used for filtering down the returned search quantitities')
    dtype: str | list[str] | None = Field(None, description='The data type of the search quantity.')
    aggregatable: bool | None = Field(None, description='Whether the search quantity is aggregatable.')


def parse_jmespath(input: str) -> dict[str, Any]:
    """
    Parses a JMESPath expression and extracts the targeted quantity along with additional details.

    Args:
        input (str): The JMESPath expression to parse.

    Returns:
        dict: Contains keys 'quantity', 'extras', 'path', 'schema', and 'error'.
    """
    match = SCHEMA_REGEX.search(input)
    schema = ''
    path = input
    if match:
        schema = match.group(0)
        path = input[:match.start()] + input[match.end():]

    # Try to compile JMESPath call, report error
    error = None
    ast = None
    try:
        ast = jmespath.compile(path).parsed
    except Exception as e:
        return {'quantity': None, 'path': None, 'extras': None, 'error': str(e), 'schema': ''}

    # Walk down depth-first the AST to extract the targeted quantity
    def recurse_ast(node):
        type_ = node.get('type')
        name = node.get('name')
        children = node.get('children', [])
        field = []
        extras = []

        if children:
            child_fields = []
            child_extras = []
            for child in children:
                field_inner, extras_inner = recurse_ast(child)
                child_fields.append(field_inner)
                child_extras.append(extras_inner)
            # In filter projections we save the filter field in extras
            if type_ == 'filter_projection':
                for child_field in child_fields[:2]:
                    field.extend(child_field)
                extras.append(child_fields[0] + child_fields[2])
            # In *_by we save the referenced variable in extras
            elif type_ == 'function' and name == 'min_by':
                field.extend(child_fields[0])
                extras.append(child_fields[0] + child_fields[1])
            # For other types we simply extend definitions and extras in the order
            # they are defined in
            else:
                for child_field in child_fields:
                    field.extend(child_field)
                for child_extra in child_extras:
                    extras.extend(child_extra)
        else:
            if type_ == 'field':
                return [node['value']], extras
        return field, extras

    field, extras_list = recurse_ast(ast)
    quantity = '.'.join(field) + schema
    extras = ['.'.join(x) + schema for x in extras_list]

    return {'quantity': quantity, 'extras': extras, 'path': path, 'schema': schema, 'error': error}


class DataType(Enum):
    INT = 'int'
    FLOAT = 'float'
    TIMESTAMP = 'timestamp'
    STRING = 'string'
    ENUM = 'enum'
    BOOLEAN = 'boolean'
    UNKNOWN = 'unknown'


def get_datatype(type_obj) -> DataType:
    """
    Converts a metainfo data type object to a simplified string representation.

    Args:
        type_obj (Any): The data type object.

    Returns:
        DataType: Simplified data type value.
    """
    type_data = type_obj.get('type_data') if type_obj and isinstance(type_obj, dict) else None
    type_kind = type_obj.get('type_kind') if type_obj and isinstance(type_obj, dict) else None

    if isinstance(type_data, str) and 'int' in type_data:
        return DataType.INT.value
    elif isinstance(type_data, str) and 'float' in type_data:
        return DataType.FLOAT.value
    elif type_data in ['nomad.metainfo.metainfo._Datetime', 'nomad.metainfo.data_type.Datetime']:
        return DataType.TIMESTAMP.value
    elif type_data == 'str':
        return DataType.STRING.value
    elif isinstance(type_kind, str) and type_kind.lower() == 'enum':
        return 'enum'
    elif type_data == 'bool':
        return DataType.BOOLEAN.value
    else:
        return DataType.UNKNOWN.value


def normalize_name(input: str) -> str:
    """
    Normalizes the input string by replacing dots, underscores, and spaces and converting to lowercase.

    Args:
        input (str): The string to normalize.

    Returns:
        str: Normalized string.
    """
    return input.replace('_', ' ').replace('.', ' ').replace(' ', '').lower()


def get_search_quantity(search_quantity, name: str, is_section: bool = False, repeats: bool = False) -> SearchQuantity:
    """
    Constructs a SearchQuantity object from the provided search quantity metadata.

    Args:
        search_quantity (Any): The search quantity object containing metadata.
        name (str): The name of the search quantity.
        is_section (bool, optional): Indicates if the search quantity is a section. Defaults to False.
        repeats (bool, optional): Indicates if the search quantity repeats. Defaults to False.

    Returns:
        SearchQuantity: An instance populated with relevant attributes.
    """
    if is_section:
        keys = ['description', 'nested', 'repeats']
        metadict = search_quantity.sub_section.m_to_dict(with_meta=True)
        instanceMeta = search_quantity.m_to_dict(with_meta=True)
        metadict['repeats'] = repeats or instanceMeta.get('repeats')
        es_annotations = search_quantity.m_get_annotations(
            Elasticsearch, as_list=True
        )
        nested = any(x.nested for x in es_annotations)
        metadict['nested'] = nested
    else:
        keys = [
            'description',
            'type',
            'unit',
            'shape',
            'aliases',
            'aggregatable',
            'dynamic',
            'repeats',
        ]
        metadict = search_quantity.definition.m_to_dict(with_meta=True)
        metadict['aggregatable'] = search_quantity.aggregatable
        metadict['dynamic'] = search_quantity.dynamic
        metadict['repeats'] = search_quantity.repeats
        metadict['type'] = get_datatype(metadict['type'])


    result = SearchQuantity(quantity=name, quantity_normalized=normalize_name(name))
    for key in keys:
        val = metadict.get(key)
        if val is not None:
            setattr(result, key, val)

    return result


def glob(path: str, include: list[str], exclude: list[str]) -> bool:
    """
    Determines if the given path matches include patterns and is not excluded.

    Args:
        path (str): The file path to check.
        include (list[str]): Glob patterns for inclusion.
        exclude (list[str]): Glob patterns for exclusion.

    Returns:
        bool: True if the path is accepted, False otherwise.
    """
    match = False if include else True
    if include:
        for pattern in include:
            if fnmatch.fnmatch(path, pattern):
                match = True
                break
    if exclude:
        for pattern in exclude:
            if fnmatch.fnmatch(path, pattern):
                match = False
                break
    return match


def prefilter_search_quantities(search_quantities: dict[str, SearchQuantity], app_path: str):
    """
    Pre-filters search quantities for a specific app based on its entry point configuration.

    Args:
        search_quantities (dict[str, SearchQuantity]): All available search quantities.
        app_path (str): The app path used to filter quantities.

    Returns:
        list[SearchQuantity]: A list of filtered search quantities.
    """
    entry_point = app_entry_points_cache.get(app_path)
    search_quantity_filter = entry_point.app.search_quantities
    include = search_quantity_filter.include
    exclude = search_quantity_filter.exclude
    return [
        value
        for key, value in search_quantities.items()
        if glob(key, include, exclude)
    ]


def match_search_quantities(search_quantities: list[SearchQuantity], query: SearchQuantityQuery) -> list[SearchQuantity]:
    """
    Filters and sorts search quantities based on the provided query.

    Args:
        search_quantities (list[SearchQuantity]): List of search quantities.
        query (SearchQuantityQuery): Query criteria for filtering.

    Returns:
        list[SearchQuantity]: Filtered and sorted search quantities.
    """
    # Prepare the filters
    dtypes = {query.dtype} if isinstance(query.dtype, str) else set(query.dtype) if query.dtype else None
    input_norm = normalize_name(query.input) if query.input else None

    # Use a list comprehension to filter search quantities
    filtered = [
        sq for sq in search_quantities
        if (dtypes is None or sq.type in dtypes)
           and (query.aggregatable is None or query.aggregatable == sq.aggregatable)
           and (input_norm is None or input_norm in sq.quantity_normalized)
    ]

    # Sort by how closely the search quantity's name matches the query input.
    if query.input:
        query_input_len = len(query.input)
        filtered.sort(key=lambda sq: len(sq.quantity) - query_input_len)

    return filtered


class AppAPIEntryPoint(APIEntryPoint):
    def load(self):
        """
        Loads and configures the FastAPI application with endpoints for app entry points and search quantities.

        Returns:
            FastAPI: The configured FastAPI application instance.
        """
        from fastapi import FastAPI
        from fastapi import HTTPException
        from fastapi.middleware.cors import CORSMiddleware

        from nomad.datamodel import EntryArchive
        from nomad.app.v1.models.pagination import Pagination
        from nomad.app.v1.models.models import WithQuery

        class SearchQuantityRequest(WithQuery):
            app_path: str | None = Field(None, description='Path of the app in which the search quantities should be searched for.')
            query: SearchQuantityQuery = Field(SearchQuantityQuery(), description='Query for filtering search quantities.')
            pagination: Pagination = Field(description='Controls the pagination of the values.')

        # Create a mapping from app route to app entry point
        for entry_point in config.plugins.entry_points.filtered_values():
            if isinstance(entry_point, AppEntryPoint):
                app_entry_points_cache[entry_point.app.path] = entry_point

        # Create a dictionary containing all available search quantities
        all_search_quantities = {key: get_search_quantity(value, key) for key, value in entry_type.quantities.items() if not value.annotation.suggestion}
        def get_sections(m_def, prefix=None, repeats=False):
            for sub_section_def in m_def.all_sub_sections.values():
                name = sub_section_def.name
                full_name = f'{prefix}.{name}' if prefix else name
                info = get_search_quantity(sub_section_def, full_name, True, repeats)
                repeats_child = info.repeats
                all_search_quantities[full_name] = info
                get_sections(sub_section_def.sub_section, full_name, repeats_child)
        get_sections(EntryArchive.results.sub_section, 'results')

        # Create the app
        fastapi_app = FastAPI(root_path='', title=self.name, description=self.description)

        # Enable CORS
        fastapi_app.add_middleware(
            CORSMiddleware,
            allow_origins=["*"],
            allow_credentials=True,
            allow_methods=["*"],
            allow_headers=["*"],
        )

        # Entry point for getting information about all apps
        @fastapi_app.get('/entry-points')
        async def get_entry_points():
            apps = []
            for id, app_entry_point in app_entry_points_cache.items():
                app = app_entry_point.app.dict()
                app['id'] = id
                apps.append(app)
            return {'data': apps}

        # Entry point for getting information about a specific app
        @fastapi_app.get('/entry-points/{app_path}')
        async def get_entry_point(app_path: str):
            # Try the cache first
            if app_path in app_cache:
                return app_cache[app_path]

            # Find the app entry point definition
            try:
                entry_point = app_entry_points_cache[app_path]
            except KeyError as e:
                raise HTTPException(status_code=404, detail=f'Could not find an app with the path "{app_path}".')

            # Load the initially required search quantities for the entry point.
            search_quantities = {}
            app = entry_point.app

            def add_jmespath_search_quantity(name: str, location: str = None):
                data = parse_jmespath(name)
                if data['error']:
                    raise HTTPException(
                        status_code=422,
                        detail=f'Could not parse the search quantity "{name}" defined in {location}.'
                    )
                quantities = [data['quantity']] + data['extras']
                for quantity in quantities:
                    add_search_quantity(quantity, location)

            def add_search_quantity(name: str, location: str = None):
                if name in search_quantities:
                    return
                search_quantity = all_search_quantities.get(name)
                if search_quantity is None:
                    raise HTTPException(
                        status_code=422,
                        detail=f'Could not load the search quantity "{name}" defined in {location}. Please check for typos and ensure that the required schema package is installed and activated.'
                    )
                search_quantities[name] = search_quantity.dict()

            # Load definitions from columns
            for column in app.columns or []:
                add_jmespath_search_quantity(column.search_quantity, 'the results table as a column')

            # Load definitions from widgets
            if app.dashboard:
                for widget in app.dashboard.widgets or []:
                    if isinstance(widget, (WidgetPeriodicTable, WidgetTerms)):
                        add_search_quantity(widget.search_quantity)
                    elif isinstance(widget, (WidgetHistogram)):
                        add_search_quantity(widget.x.search_quantity)
                    elif isinstance(widget, (WidgetScatterPlot)):
                        add_jmespath_search_quantity(
                            widget.x.search_quantity,
                            'the x-axis of a scatter plot widget'
                        )
                        add_jmespath_search_quantity(
                            widget.y.search_quantity,
                            'the y-axis of a scatter plot widget'
                        )
                        if widget.markers and widget.markers.color:
                            add_jmespath_search_quantity(
                                widget.markers.color.search_quantity,
                                'the marker color of a scatter plot widget'
                            )

            # Load definitions from menus
            def load_menu_definitions(menu):
                for item in menu.items or []:
                    if isinstance(item, Menu):
                        load_menu_definitions(item)
                    if isinstance(item, MenuItemNestedObject):
                        add_search_quantity(item.path, 'a menu nested object item')
                        load_menu_definitions(item)
                    elif isinstance(item, MenuItemTerms):
                        add_search_quantity(item.search_quantity, 'a menu terms item')
                    elif isinstance(item, MenuItemHistogram):
                        add_search_quantity(item.x.search_quantity, 'a menu histogram item')
                    elif isinstance(item, MenuItemPeriodicTable):
                        add_search_quantity(item.search_quantity, 'a menu periodic table item')
            if app.menu:
                load_menu_definitions(app.menu)

            # Load definitions from filters_locked
            for key in (app.filters_locked or {}).keys():
                add_search_quantity(key, 'filters_locked')

            # Form reponse and cache it
            response =  {
                'app': entry_point.app.dict(),
                'search_quantities': search_quantities
            }
            app_cache[app_path] = response

            return response

        # Entry point for getting suggestions for search quantities. This
        # endpoint route cannot be tied to a specific entry point or dataset as
        # it can be used for building a new app on the fly.
        @fastapi_app.post(
            '/search-quantities'
        )
        async def get_entry_point_search_quantities(data: SearchQuantityRequest):
            # If matching against a specific app, create a cached list of
            # pre-filtered search quantities for it
            if data.app_path:
                if data.app_path not in app_entry_points_cache:
                    raise HTTPException(status_code=404, detail=f'Could not find an app with the path "{data.app_path}".')
                search_quantities = app_search_quantity_cache.get(data.app_path)
                if search_quantities is None:
                    search_quantities = prefilter_search_quantities(all_search_quantities, data.app_path)
                    app_search_quantity_cache[data.app_path] = search_quantities
            else:
                search_quantities = all_search_quantities.values()

            # Filter the search quantities based on the query
            search_quantities = match_search_quantities(search_quantities, data.query)

            page = data.pagination.page
            page_size = data.pagination.page_size
            return search_quantities[(page - 1) * page_size:min(len(search_quantities), page * page_size)]

        return fastapi_app
