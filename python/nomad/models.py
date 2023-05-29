from __future__ import annotations
from typing import (
    Dict,
    Optional,
    Type,
    Literal,
    Union,
    Any,
    Callable,
    ForwardRef,
    get_type_hints,
    get_origin,
    get_args,
    cast,
)
from pydantic import BaseModel, create_model, Extra


ref_prefix = "#/components/schemas"


class DictBaseModel(BaseModel):
    class Config:
        extra = Extra.allow

        @staticmethod
        def schema_extra(schema: dict[str, Any], model: Type[DictBaseModel]) -> None:
            if "m_children" not in model.__annotations__:
                raise TypeError(
                    f"No __type__ field defined for dict model {model.__name__}. "
                )
            children_annotation = model.__annotations__["m_children"]
            value_type = get_args(get_args(children_annotation)[0])[1]
            if value_type is None:
                raise TypeError(
                    f"Could not determine __type__'s type. Did you miss to call update_forward_refs()?"
                )

            if get_origin(value_type) == Union:
                value_types = get_args(value_type)
            else:
                value_types = [value_type]

            types = []
            for value_type in value_types:
                if isinstance(value_type, ForwardRef):
                    value_type = value_type.__forward_value__

                if value_type == Literal["*"]:
                    types.append({"enum": ["*"], "type": "string"})
                else:
                    types.append({"$ref": f"{ref_prefix}/{value_type.__name__}"})

            if "properties" in schema:
                for property in schema["properties"].values():
                    if "$ref" in property:
                        types.append(property)

                schema["properties"].pop("m_children")

            schema["additionalProperties"] = {"anyOf": types}


class QueryOptions(BaseModel):
    page: Optional[int]
    page_offset: Optional[int]


class ResponseOptions(BaseModel):
    total: int
    page: int
    page_offset: int


class Path(DictBaseModel):
    __type__: Path


class Section(DictBaseModel):
    __type__: Section


class Entry(BaseModel):
    entry_id: str
    entry_name: Optional[str]
    archive: Section


class Entries(DictBaseModel):
    m_query: Optional[QueryOptions]
    m_response: ResponseOptions
    __type__: Entry


class Upload(BaseModel):
    upload_id: str
    upload_name: Optional[str]
    entries: Entries
    raw: Path


class Uploads(DictBaseModel):
    m_query: Optional[QueryOptions]
    m_response: ResponseOptions
    __type__: Upload


class Root(BaseModel):
    uploads: Uploads


def get_query_type(type_hint: Type) -> Type:
    origin, args = get_origin(type_hint), get_args(type_hint)
    if origin is None and issubclass(type_hint, BaseModel):
        return generate_query_model(type_hint)

    if origin is dict:
        key_type, value_type = args
        return Dict[key_type, get_query_type(value_type)]

    if type_hint is str:
        return Literal["*"]

    if origin is Union and len(args) == 2 and args[1] is type(None):
        return get_query_type(args[0])

    raise NotImplementedError()


def get_response_type(type_hint: Type) -> Type:
    origin, args = get_origin(type_hint), get_args(type_hint)
    if origin is None and issubclass(type_hint, BaseModel):
        return generate_response_model(type_hint)
    if origin is dict:
        key_type, value_type = args
        if value_type == type_hint:
            # We have detected direct type recursion, like in
            # Path = Dict[str, 'Path']
            return type_hint
        return Dict[key_type, get_response_type(value_type)]
    elif type_hint is str:
        return type_hint
    elif origin is Union and len(args) == 2 and args[1] is type(None):
        return get_response_type(args[0])
    else:
        raise NotImplementedError()


def generate_model(
    source_model: Type[BaseModel],
    suffix: str,
    generate_type: Callable[[type], type],
    **kwargs,
):
    result_model_name = f"{source_model.__name__}{suffix}"
    if source_model is Root:
        result_model_name = suffix

    type_hints = get_type_hints(source_model)
    fields = dict(**kwargs)
    for field_name, type_hint in type_hints.items():
        if field_name == "__type__":
            if not issubclass(type_hint, BaseModel):
                raise TypeError(
                    "Only Pydantic model classes are supported as __type__ types."
                )
            if type_hint == source_model:
                # direct recursion
                value_type = cast(Type, ForwardRef(result_model_name))
                if suffix == "Query":
                    value_type = Union[value_type, Literal["*"]]
            else:
                value_type = generate_model(type_hint, suffix, generate_type)
            fields["m_children"] = (Optional[Dict[str, cast(Type, value_type)]], None)
        if field_name.startswith("__"):
            continue
        if field_name.startswith("m_"):
            if field_name == f"m_{suffix.lower()}":
                fields[field_name] = (type_hint, ... if suffix == "Response" else None)
            continue

        fields[field_name] = (Optional[generate_type(type_hint)], None)

    config = getattr(source_model, "Config", None)
    result_model = create_model(result_model_name, __config__=config, **fields)
    result_model.update_forward_refs()
    return result_model


def generate_query_model(source_model: Type[BaseModel], **kwargs):
    return generate_model(source_model, "Query", get_query_type, **kwargs)


def generate_response_model(source_model: Type[BaseModel], **kwargs):
    return generate_model(source_model, "Response", get_response_type, **kwargs)


Query = generate_query_model(Root)
Response = generate_response_model(Root)


if __name__ == "__main__":
    import sys

    ref_prefix = "#/definitions"

    model = getattr(sys.modules[__name__], sys.argv[1])
    print(model.schema_json(indent=2))
