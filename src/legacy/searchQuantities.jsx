export const searchQuantities = {
  "upload_id": {
    "name": "upload_id",
    "description": "The persistent and globally unique identifier for the upload of the entry",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "upload_name": {
    "name": "upload_name",
    "description": "The user provided upload name",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "upload_create_time": {
    "name": "upload_create_time",
    "description": "The date and time when the upload was created in nomad",
    "type": {
      "type_kind": "custom",
      "type_data": "nomad.metainfo.data_type.Datetime"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "entry_id": {
    "name": "entry_id",
    "description": "A persistent and globally unique identifier for the entry",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "entry_name": {
    "name": "entry_name",
    "description": "A brief human readable name for the entry.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "entry_name.prefix": {
    "name": "entry_name",
    "description": "A brief human readable name for the entry.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "entry_type": {
    "name": "entry_type",
    "description": "The main schema definition. This is the name of the section used for data.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "calc_id": {
    "name": "calc_id",
    "description": "Legacy field name, use `entry_id` instead.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "entry_create_time": {
    "name": "entry_create_time",
    "description": "The date and time when the entry was created in nomad",
    "type": {
      "type_kind": "custom",
      "type_data": "nomad.metainfo.data_type.Datetime"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "parser_name": {
    "name": "parser_name",
    "description": "The NOMAD parser used for the last processing",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "mainfile": {
    "name": "mainfile",
    "description": "The path to the mainfile from the root directory of the uploaded files",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "mainfile.path": {
    "name": "mainfile",
    "description": "The path to the mainfile from the root directory of the uploaded files",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "mainfile_key": {
    "name": "mainfile_key",
    "description": "Key used to differentiate between different *child entries* of an entry.\nFor parent entries and entries that do not have any children, the value should\nbe empty.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "mainfile_key.path": {
    "name": "mainfile_key",
    "description": "Key used to differentiate between different *child entries* of an entry.\nFor parent entries and entries that do not have any children, the value should\nbe empty.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "text_search_contents": {
    "name": "text_search_contents",
    "description": "Contains text contents that should be considered when\ndoing free text queries for entries.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "files": {
    "name": "files",
    "description": "The paths to the files within the upload that belong to this entry.\nAll files within the same directory as the entry's mainfile are considered the\nauxiliary files that belong to the entry.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "files.path": {
    "name": "files",
    "description": "The paths to the files within the upload that belong to this entry.\nAll files within the same directory as the entry's mainfile are considered the\nauxiliary files that belong to the entry.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "pid": {
    "name": "pid",
    "description": "The unique, sequentially enumerated, integer PID that was used in the legacy\nNOMAD CoE. It allows to resolve URLs of the old NOMAD CoE Repository.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "raw_id": {
    "name": "raw_id",
    "description": "The code specific identifier extracted from the entry's raw files by the parser,\nif supported.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "external_id": {
    "name": "external_id",
    "description": "A user provided external id. Usually the id for an entry in an external database\nwhere the data was imported from.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "published": {
    "name": "published",
    "description": "Indicates if the entry is published",
    "type": {
      "type_kind": "python",
      "type_data": "bool"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "publish_time": {
    "name": "publish_time",
    "description": "The date and time when the upload was published in nomad",
    "type": {
      "type_kind": "custom",
      "type_data": "nomad.metainfo.data_type.Datetime"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "with_embargo": {
    "name": "with_embargo",
    "description": "Indicated if this entry is under an embargo",
    "type": {
      "type_kind": "python",
      "type_data": "bool"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "processed": {
    "name": "processed",
    "description": "Indicates that the entry is successfully processed.",
    "type": {
      "type_kind": "python",
      "type_data": "bool"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "last_processing_time": {
    "name": "last_processing_time",
    "description": "The date and time of the last processing.",
    "type": {
      "type_kind": "custom",
      "type_data": "nomad.metainfo.data_type.Datetime"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "processing_errors": {
    "name": "processing_errors",
    "description": "Errors that occurred during processing",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "nomad_version": {
    "name": "nomad_version",
    "description": "The NOMAD version used for the last processing",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "nomad_commit": {
    "name": "nomad_commit",
    "description": "The NOMAD commit used for the last processing",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "comment": {
    "name": "comment",
    "description": "A user provided comment for this entry",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "references": {
    "name": "references",
    "description": "User provided references (URLs) for this entry",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "external_db": {
    "name": "external_db",
    "description": "The repository or external database where the original data resides",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "AFLOW",
        "EELS Data Base",
        "Kyoto Phonopy Database",
        "Materials Project",
        "OQMD",
        "The Perovskite Database Project"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "origin": {
    "name": "origin",
    "description": "A short human readable description of the entries origin. Usually it is the\nhandle of an external database/repository or the name of the main author.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "main_author.name": {
    "name": "name",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "main_author.name.text": {
    "name": "name",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "main_author.user_id": {
    "name": "user_id",
    "description": "The unique, persistent keycloak UUID",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "main_author": {
    "name": "main_author",
    "description": "The main author of the entry",
    "type": {
      "type_kind": "User",
      "type_data": "User"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "authors.name": {
    "name": "name",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "authors.name.text": {
    "name": "name",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "authors": {
    "name": "authors",
    "description": "All authors (main author and co-authors)",
    "type": {
      "type_kind": "Author",
      "type_data": "Author"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "writers.name": {
    "name": "name",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "writers.name.text": {
    "name": "name",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "writers.user_id": {
    "name": "user_id",
    "description": "The unique, persistent keycloak UUID",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "writers": {
    "name": "writers",
    "description": "All writers (main author, upload coauthors)",
    "type": {
      "type_kind": "User",
      "type_data": "User"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "writer_groups": {
    "name": "writer_groups",
    "description": "Groups with write access (= coauthor groups).",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "viewers.name": {
    "name": "name",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "viewers.name.text": {
    "name": "name",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "viewers.user_id": {
    "name": "user_id",
    "description": "The unique, persistent keycloak UUID",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "viewers": {
    "name": "viewers",
    "description": "All viewers (main author, upload coauthors, and reviewers)",
    "type": {
      "type_kind": "User",
      "type_data": "User"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "viewer_groups": {
    "name": "viewer_groups",
    "description": "Groups with read access (= coauthor groups + reviewer groups).",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "datasets.dataset_id": {
    "name": "dataset_id",
    "description": "The unique identifier for this dataset as a string. It should be\na randomly generated UUID, similar to other nomad ids.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "datasets.dataset_name": {
    "name": "dataset_name",
    "description": "The human-readable name of the dataset as string. The dataset name must be\nunique for the user.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "datasets.doi": {
    "name": "doi",
    "description": "The optional Document Object Identifier (DOI) associated with this dataset.\nNomad can register DOIs that link back to the respective representation of\nthe dataset in the nomad UI. This quantity holds the string representation of\nthis DOI. There is only one per dataset. The DOI is just the DOI name, not its\nfull URL, e.g. \"10.17172/nomad/2019.10.29-1\".",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "datasets.dataset_create_time": {
    "name": "dataset_create_time",
    "description": "The date when the dataset was first created.",
    "type": {
      "type_kind": "custom",
      "type_data": "nomad.metainfo.data_type.Datetime"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "datasets.dataset_modified_time": {
    "name": "dataset_modified_time",
    "description": "The date when the dataset was last modified. An owned dataset\ncan only be extended after a DOI was assigned. A foreign dataset cannot be changed\nonce a DOI was assigned.",
    "type": {
      "type_kind": "custom",
      "type_data": "nomad.metainfo.data_type.Datetime"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "datasets.dataset_type": {
    "name": "dataset_type",
    "description": "The type determined if a dataset is owned, i.e. was created by\nthe authors of the contained entries; or if a dataset is foreign,\ni.e. it was created by someone not necessarily related to the entries.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "foreign",
        "owned"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "datasets": {
    "name": "datasets",
    "description": "A list of user curated datasets this entry belongs to.",
    "type": {
      "type_kind": "reference",
      "type_data": "/packages/19/section_definitions/0"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "domain": {
    "name": "domain",
    "description": "The material science domain",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "dft",
        "ems",
        "nexus"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "n_quantities": {
    "name": "n_quantities",
    "description": "Number of metainfo quantities parsed from the entry.",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "quantities": {
    "name": "quantities",
    "description": "All quantities that are used by this entry.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "quantities.path": {
    "name": "quantities",
    "description": "All quantities that are used by this entry.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "sections": {
    "name": "sections",
    "description": "All sections that are present in this entry. This field is deprecated and will be removed.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "optimade.elements": {
    "name": "elements",
    "description": "Names of the different elements present in the structure.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "Ac",
        "Ag",
        "Al",
        "Am",
        "Ar",
        "As",
        "At",
        "Au",
        "B",
        "Ba",
        "Be",
        "Bh",
        "Bi",
        "Bk",
        "Br",
        "C",
        "Ca",
        "Cd",
        "Ce",
        "Cf",
        "Cl",
        "Cm",
        "Cn",
        "Co",
        "Cr",
        "Cs",
        "Cu",
        "Db",
        "Ds",
        "Dy",
        "Er",
        "Es",
        "Eu",
        "F",
        "Fe",
        "Fl",
        "Fm",
        "Fr",
        "Ga",
        "Gd",
        "Ge",
        "H",
        "He",
        "Hf",
        "Hg",
        "Ho",
        "Hs",
        "I",
        "In",
        "Ir",
        "K",
        "Kr",
        "La",
        "Li",
        "Lr",
        "Lu",
        "Lv",
        "Mc",
        "Md",
        "Mg",
        "Mn",
        "Mo",
        "Mt",
        "N",
        "Na",
        "Nb",
        "Nd",
        "Ne",
        "Nh",
        "Ni",
        "No",
        "Np",
        "O",
        "Og",
        "Os",
        "P",
        "Pa",
        "Pb",
        "Pd",
        "Pm",
        "Po",
        "Pr",
        "Pt",
        "Pu",
        "Ra",
        "Rb",
        "Re",
        "Rf",
        "Rg",
        "Rh",
        "Rn",
        "Ru",
        "S",
        "Sb",
        "Sc",
        "Se",
        "Sg",
        "Si",
        "Sm",
        "Sn",
        "Sr",
        "Ta",
        "Tb",
        "Tc",
        "Te",
        "Th",
        "Ti",
        "Tl",
        "Tm",
        "Ts",
        "U",
        "V",
        "W",
        "X",
        "Xe",
        "Y",
        "Yb",
        "Zn",
        "Zr"
      ]
    },
    "shape": [
      "1..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "optimade.nelements": {
    "name": "nelements",
    "description": "Number of different elements in the structure as an integer.",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "optimade.elements_ratios": {
    "name": "elements_ratios",
    "description": "Relative proportions of different elements in the structure.",
    "type": {
      "type_kind": "python",
      "type_data": "float"
    },
    "shape": [
      "nelements"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "optimade.chemical_formula_descriptive": {
    "name": "chemical_formula_descriptive",
    "description": "The chemical formula for a structure as a string in a form chosen by the API\nimplementation.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "optimade.chemical_formula_reduced": {
    "name": "chemical_formula_reduced",
    "description": "The reduced chemical formula for a structure as a string with element symbols and\ninteger chemical proportion numbers. The proportion number MUST be omitted if it is 1.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "optimade.chemical_formula_hill": {
    "name": "chemical_formula_hill",
    "description": "The chemical formula for a structure in Hill form with element symbols followed by\ninteger chemical proportion numbers. The proportion number MUST be omitted if it is 1.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "optimade.chemical_formula_anonymous": {
    "name": "chemical_formula_anonymous",
    "description": "The anonymous formula is the chemical_formula_reduced, but where the elements are\ninstead first ordered by their chemical proportion number, and then, in order left to\nright, replaced by anonymous symbols A, B, C, ..., Z, Aa, Ba, ..., Za, Ab, Bb, ... and\nso on.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "optimade.nperiodic_dimensions": {
    "name": "nperiodic_dimensions",
    "description": "An integer specifying the number of periodic dimensions in the structure, equivalent\nto the number of non-zero entries in dimension_types.",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "optimade.nsites": {
    "name": "nsites",
    "description": "An integer specifying the length of the cartesian_site_positions property.",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "optimade.structure_features": {
    "name": "structure_features",
    "description": "A list of strings that flag which special features are used by the structure.\n\n- disorder: This flag MUST be present if any one entry in the species list has a\nchemical_symbols list that is longer than 1 element.\n- unknown_positions: This flag MUST be present if at least one component of the\ncartesian_site_positions list of lists has value null.\n- assemblies: This flag MUST be present if the assemblies list is present.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "assemblies",
        "disorder",
        "unknown_positions"
      ]
    },
    "shape": [
      "1..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "section_defs.definition_qualified_name": {
    "name": "definition_qualified_name",
    "description": "The qualified name of the compatible section.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "section_defs.definition_id": {
    "name": "definition_id",
    "description": "The definition id of the compatible section.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "section_defs.used_directly": {
    "name": "used_directly",
    "description": "If the compatible section is directly used as base section.",
    "type": {
      "type_kind": "python",
      "type_data": "bool"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "entry_references.target_reference": {
    "name": "target_reference",
    "description": "The full url like reference of the the target.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "entry_references.target_entry_id": {
    "name": "target_entry_id",
    "description": "The id of the entry containing the target.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "entry_references.target_mainfile": {
    "name": "target_mainfile",
    "description": "The mainfile of the entry containing the target.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "entry_references.target_upload_id": {
    "name": "target_upload_id",
    "description": "The id of the upload containing the target.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "entry_references.target_name": {
    "name": "target_name",
    "description": "The name of the target quantity/section.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "entry_references.target_path": {
    "name": "target_path",
    "description": "The path of the target quantity/section in its archive.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "entry_references.source_name": {
    "name": "source_name",
    "description": "The name of the source (self) quantity/section in its archive.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "entry_references.source_path": {
    "name": "source_path",
    "description": "The path of the source (self) quantity/section in its archive.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "entry_references.source_quantity": {
    "name": "source_quantity",
    "description": "A reference to the quantity definition that defines the reference",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "search_quantities.id": {
    "name": "id",
    "description": "The full identifier for this quantity that contains the path in the schema +\nschema name.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "search_quantities.definition": {
    "name": "definition",
    "description": "A reference to the quantity definition.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "search_quantities.path_archive": {
    "name": "path_archive",
    "description": "Path of the value within the archive.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "search_quantities.bool_value": {
    "name": "bool_value",
    "description": "The value mapped as an ES boolean field.",
    "type": {
      "type_kind": "python",
      "type_data": "bool"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "search_quantities.str_value": {
    "name": "str_value",
    "description": "The value mapped as an ES text and keyword field.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "search_quantities.str_value.keyword": {
    "name": "str_value",
    "description": "The value mapped as an ES text and keyword field.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "search_quantities.int_value": {
    "name": "int_value",
    "description": "The value mapped as an ES long number field.",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "search_quantities.float_value": {
    "name": "float_value",
    "description": "The value mapped as an ES double number field.",
    "type": {
      "type_kind": "python",
      "type_data": "float"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "search_quantities.datetime_value": {
    "name": "datetime_value",
    "description": "The value mapped as an ES date field.",
    "type": {
      "type_kind": "custom",
      "type_data": "nomad.metainfo.data_type.Datetime"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.material_id": {
    "name": "material_id",
    "description": "A fixed length, unique material identifier in the form of a hash\ndigest.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "results.material.material_name": {
    "name": "material_name",
    "description": "Meaningful names for this a material if any can be assigned.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.structural_type": {
    "name": "structural_type",
    "description": "Structural class determined from the atomic structure.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "1D",
        "2D",
        "atom",
        "bulk",
        "molecule / cluster",
        "not processed",
        "surface",
        "unavailable"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.dimensionality": {
    "name": "dimensionality",
    "description": "Dimensionality of the system. For atomistic systems this is\nautomatically evaluated by using the topology-scaling algorithm:\nhttps://doi.org/10.1103/PhysRevLett.118.106101.\n\n| Value | Description |\n| --------- | ----------------------- |\n| `'0D'` | Not connected periodically |\n| `'1D'` | Periodically connected in one dimension |\n| `'2D'` | Periodically connected in two dimensions |\n| `'3D'` | Periodically connected in three dimensions |",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "0D",
        "1D",
        "2D",
        "3D"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.building_block": {
    "name": "building_block",
    "description": "More exact classification for this system, i.e. the type of \"building\nblock\" it represents.\n\n| Value | Description |\n| --------- | ----------------------- |\n| `'surface'` | Structure built from a unit cell that repeats periodically in two directions and at least twice, but not infinitely in a third direction. |\n| `'2D material'` | Structure built from a unit cell that repeats periodically in two directions and only once in a third direction. |\n| `'molecule'` | Molecule defined in the force-field topology |\n| `'monomer'` | Monomer defined in the force-field topology |",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "2D material",
        "molecule",
        "monomer",
        "surface"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.functional_type": {
    "name": "functional_type",
    "description": "Classification based on the functional properties.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.compound_type": {
    "name": "compound_type",
    "description": "Classification based on the chemical formula.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.elements": {
    "name": "elements",
    "description": "Names of the different elements present in the structure.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "Ac",
        "Ag",
        "Al",
        "Am",
        "Ar",
        "As",
        "At",
        "Au",
        "B",
        "Ba",
        "Be",
        "Bh",
        "Bi",
        "Bk",
        "Br",
        "C",
        "Ca",
        "Cd",
        "Ce",
        "Cf",
        "Cl",
        "Cm",
        "Cn",
        "Co",
        "Cr",
        "Cs",
        "Cu",
        "Db",
        "Ds",
        "Dy",
        "Er",
        "Es",
        "Eu",
        "F",
        "Fe",
        "Fl",
        "Fm",
        "Fr",
        "Ga",
        "Gd",
        "Ge",
        "H",
        "He",
        "Hf",
        "Hg",
        "Ho",
        "Hs",
        "I",
        "In",
        "Ir",
        "K",
        "Kr",
        "La",
        "Li",
        "Lr",
        "Lu",
        "Lv",
        "Mc",
        "Md",
        "Mg",
        "Mn",
        "Mo",
        "Mt",
        "N",
        "Na",
        "Nb",
        "Nd",
        "Ne",
        "Nh",
        "Ni",
        "No",
        "Np",
        "O",
        "Og",
        "Os",
        "P",
        "Pa",
        "Pb",
        "Pd",
        "Pm",
        "Po",
        "Pr",
        "Pt",
        "Pu",
        "Ra",
        "Rb",
        "Re",
        "Rf",
        "Rg",
        "Rh",
        "Rn",
        "Ru",
        "S",
        "Sb",
        "Sc",
        "Se",
        "Sg",
        "Si",
        "Sm",
        "Sn",
        "Sr",
        "Ta",
        "Tb",
        "Tc",
        "Te",
        "Th",
        "Ti",
        "Tl",
        "Tm",
        "Ts",
        "U",
        "V",
        "W",
        "X",
        "Xe",
        "Y",
        "Yb",
        "Zn",
        "Zr"
      ]
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.n_elements": {
    "name": "n_elements",
    "description": "Number of different elements in the structure as an integer.",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.material.elements_exclusive": {
    "name": "elements_exclusive",
    "description": "String containing the chemical elements in alphabetical order and\nseparated by a single whitespace. This quantity can be used for\nexclusive element searches where you want to find entries/materials\nwith only certain given elements.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "results.material.chemical_formula_descriptive": {
    "name": "chemical_formula_descriptive",
    "description": "The chemical formula for a structure as a string in a form chosen by the API\nimplementation.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.chemical_formula_reduced": {
    "name": "chemical_formula_reduced",
    "description": "Alphabetically sorted chemical formula with reduced integer chemical\nproportion numbers. The proportion number is omitted if it is 1.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.chemical_formula_hill": {
    "name": "chemical_formula_hill",
    "description": "The chemical formula for a structure in Hill form with element\nsymbols followed by non-reduced integer chemical proportion numbers.\nThe proportion number is omitted if it is 1.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.chemical_formula_iupac": {
    "name": "chemical_formula_iupac",
    "description": "Formula where the elements are ordered using a formal list loosely\nbased on electronegativity as defined in the IUPAC nomenclature of\ninorganic chemistry (2005). Contains reduced integer chemical\nproportion numbers where the proportion number is omitted if it is\n1.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.chemical_formula_anonymous": {
    "name": "chemical_formula_anonymous",
    "description": "Formula with the elements ordered by their reduced integer chemical\nproportion number, and the chemical species replaced by\nalphabetically ordered letters. The proportion number is omitted if\nit is 1. E.g.  H2O becomes A2B and H2O2 becomes AB. The letters are\ndrawn from the english alphabet that may be extended by increasing\nthe number of letters, e.g. A, B, ..., Z, Aa, Ab and so on. This\ndefinition is in line with the similarly named OPTIMADE definition.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.chemical_formula_reduced_fragments": {
    "name": "chemical_formula_reduced_fragments",
    "description": "Alphabetically sorted chemical formula with reduced integer chemical\nproportion numbers. The proportion number is omitted if it is 1.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.material.elemental_composition.element": {
    "name": "element",
    "description": "The symbol of the element, e.g. 'Pb'.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "Ac",
        "Ag",
        "Al",
        "Am",
        "Ar",
        "As",
        "At",
        "Au",
        "B",
        "Ba",
        "Be",
        "Bh",
        "Bi",
        "Bk",
        "Br",
        "C",
        "Ca",
        "Cd",
        "Ce",
        "Cf",
        "Cl",
        "Cm",
        "Cn",
        "Co",
        "Cr",
        "Cs",
        "Cu",
        "Db",
        "Ds",
        "Dy",
        "Er",
        "Es",
        "Eu",
        "F",
        "Fe",
        "Fl",
        "Fm",
        "Fr",
        "Ga",
        "Gd",
        "Ge",
        "H",
        "He",
        "Hf",
        "Hg",
        "Ho",
        "Hs",
        "I",
        "In",
        "Ir",
        "K",
        "Kr",
        "La",
        "Li",
        "Lr",
        "Lu",
        "Lv",
        "Mc",
        "Md",
        "Mg",
        "Mn",
        "Mo",
        "Mt",
        "N",
        "Na",
        "Nb",
        "Nd",
        "Ne",
        "Nh",
        "Ni",
        "No",
        "Np",
        "O",
        "Og",
        "Os",
        "P",
        "Pa",
        "Pb",
        "Pd",
        "Pm",
        "Po",
        "Pr",
        "Pt",
        "Pu",
        "Ra",
        "Rb",
        "Re",
        "Rf",
        "Rg",
        "Rh",
        "Rn",
        "Ru",
        "S",
        "Sb",
        "Sc",
        "Se",
        "Sg",
        "Si",
        "Sm",
        "Sn",
        "Sr",
        "Ta",
        "Tb",
        "Tc",
        "Te",
        "Th",
        "Ti",
        "Tl",
        "Tm",
        "Ts",
        "U",
        "V",
        "W",
        "Xe",
        "Y",
        "Yb",
        "Zn",
        "Zr"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.elemental_composition.atomic_fraction": {
    "name": "atomic_fraction",
    "description": "The atomic fraction of the element in the system it is contained within.\nPer definition a positive value less than or equal to 1.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.elemental_composition.mass_fraction": {
    "name": "mass_fraction",
    "description": "The mass fraction of the element in the system it is contained within.\nPer definition a positive value less than or equal to 1.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.symmetry.bravais_lattice": {
    "name": "bravais_lattice",
    "description": "Identifier for the Bravais lattice in Pearson notation. The first lowercase letter\nidentifies the crystal family and can be one of the following: a (triclinic), b\n(monoclinic), o (orthorhombic), t (tetragonal), h (hexagonal) or c (cubic). The\nsecond uppercase letter identifies the centring and can be one of the following: P\n(primitive), S (face centred), I (body centred), R (rhombohedral centring) or F\n(all faces centred).",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "aP",
        "cF",
        "cI",
        "cP",
        "hP",
        "hR",
        "mP",
        "mS",
        "oF",
        "oI",
        "oP",
        "oS",
        "tI",
        "tP"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.symmetry.crystal_system": {
    "name": "crystal_system",
    "description": "Name of the crystal system.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "cubic",
        "hexagonal",
        "monoclinic",
        "orthorhombic",
        "tetragonal",
        "triclinic",
        "trigonal"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.symmetry.hall_number": {
    "name": "hall_number",
    "description": "The Hall number for this system.",
    "type": {
      "type_kind": "numpy",
      "type_data": "int32"
    },
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.material.symmetry.hall_symbol": {
    "name": "hall_symbol",
    "description": "The Hall symbol for this system.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.symmetry.point_group": {
    "name": "point_group",
    "description": "Symbol of the crystallographic point group in the Hermann-Mauguin notation.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.symmetry.space_group_number": {
    "name": "space_group_number",
    "description": "Specifies the International Union of Crystallography (IUC) number of the 3D space\ngroup of this system.",
    "type": {
      "type_kind": "numpy",
      "type_data": "int32"
    },
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.material.symmetry.space_group_symbol": {
    "name": "space_group_symbol",
    "description": "The International Union of Crystallography (IUC) short symbol of the 3D\nspace group of this system.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.symmetry.prototype_formula": {
    "name": "prototype_formula",
    "description": "The formula of the prototypical material for this structure.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "results.material.symmetry.prototype_aflow_id": {
    "name": "prototype_aflow_id",
    "description": "The identifier of this structure in the AFLOW encyclopedia of\ncrystallographic prototypes:\nhttp://www.aflowlib.org/prototype-encyclopedia/index.html",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.symmetry.structure_name": {
    "name": "structure_name",
    "description": "A common name for this structure, e.g. fcc, bcc.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "4-member ring",
        "Heusler",
        "bcc",
        "bct",
        "bct5",
        "clathrate",
        "cuprite",
        "diamond",
        "fcc",
        "fct",
        "half-Heusler",
        "hcp",
        "perovskite",
        "rock salt",
        "rutile",
        "simple cubic",
        "wurtzite",
        "zincblende"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.symmetry.strukturbericht_designation": {
    "name": "strukturbericht_designation",
    "description": "Classification of the material according to the historically grown\n'strukturbericht'.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.material.topology.system_id": {
    "name": "system_id",
    "description": "That path of this section within the metainfo that is used as a unique\nidentifier.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.label": {
    "name": "label",
    "description": "Descriptive label that identifies this structural part.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.method": {
    "name": "method",
    "description": "The method used for identifying this system.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "matid",
        "parser",
        "porosity",
        "user"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.description": {
    "name": "description",
    "description": "A short description about this part of the topology.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.material_id": {
    "name": "material_id",
    "description": "A fixed length, unique material identifier in the form of a hash\ndigest.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.material_name": {
    "name": "material_name",
    "description": "Meaningful names for this a material if any can be assigned.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.structural_type": {
    "name": "structural_type",
    "description": "Structural class determined from the atomic structure.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "1D",
        "2D",
        "active orbitals",
        "atom",
        "bulk",
        "group",
        "molecule",
        "molecule / cluster",
        "monomer",
        "not processed",
        "surface",
        "unavailable"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.dimensionality": {
    "name": "dimensionality",
    "description": "Dimensionality of the system. For atomistic systems this is\nautomatically evaluated by using the topology-scaling algorithm:\nhttps://doi.org/10.1103/PhysRevLett.118.106101.\n\n| Value | Description |\n| --------- | ----------------------- |\n| `'0D'` | Not connected periodically |\n| `'1D'` | Periodically connected in one dimension |\n| `'2D'` | Periodically connected in two dimensions |\n| `'3D'` | Periodically connected in three dimensions |",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "0D",
        "1D",
        "2D",
        "3D"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.building_block": {
    "name": "building_block",
    "description": "More exact classification for this system, i.e. the type of \"building\nblock\" it represents.\n\n| Value | Description |\n| --------- | ----------------------- |\n| `'surface'` | Structure built from a unit cell that repeats periodically in two directions and at least twice, but not infinitely in a third direction. |\n| `'2D material'` | Structure built from a unit cell that repeats periodically in two directions and only once in a third direction. |\n| `'molecule'` | Molecule defined in the force-field topology |\n| `'monomer'` | Monomer defined in the force-field topology |",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "2D material",
        "molecule",
        "monomer",
        "surface"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.functional_type": {
    "name": "functional_type",
    "description": "Classification based on the functional properties.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.compound_type": {
    "name": "compound_type",
    "description": "Classification based on the chemical formula.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.elements": {
    "name": "elements",
    "description": "Names of the different elements present in the structure.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "Ac",
        "Ag",
        "Al",
        "Am",
        "Ar",
        "As",
        "At",
        "Au",
        "B",
        "Ba",
        "Be",
        "Bh",
        "Bi",
        "Bk",
        "Br",
        "C",
        "Ca",
        "Cd",
        "Ce",
        "Cf",
        "Cl",
        "Cm",
        "Cn",
        "Co",
        "Cr",
        "Cs",
        "Cu",
        "Db",
        "Ds",
        "Dy",
        "Er",
        "Es",
        "Eu",
        "F",
        "Fe",
        "Fl",
        "Fm",
        "Fr",
        "Ga",
        "Gd",
        "Ge",
        "H",
        "He",
        "Hf",
        "Hg",
        "Ho",
        "Hs",
        "I",
        "In",
        "Ir",
        "K",
        "Kr",
        "La",
        "Li",
        "Lr",
        "Lu",
        "Lv",
        "Mc",
        "Md",
        "Mg",
        "Mn",
        "Mo",
        "Mt",
        "N",
        "Na",
        "Nb",
        "Nd",
        "Ne",
        "Nh",
        "Ni",
        "No",
        "Np",
        "O",
        "Og",
        "Os",
        "P",
        "Pa",
        "Pb",
        "Pd",
        "Pm",
        "Po",
        "Pr",
        "Pt",
        "Pu",
        "Ra",
        "Rb",
        "Re",
        "Rf",
        "Rg",
        "Rh",
        "Rn",
        "Ru",
        "S",
        "Sb",
        "Sc",
        "Se",
        "Sg",
        "Si",
        "Sm",
        "Sn",
        "Sr",
        "Ta",
        "Tb",
        "Tc",
        "Te",
        "Th",
        "Ti",
        "Tl",
        "Tm",
        "Ts",
        "U",
        "V",
        "W",
        "X",
        "Xe",
        "Y",
        "Yb",
        "Zn",
        "Zr"
      ]
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.n_elements": {
    "name": "n_elements",
    "description": "Number of different elements in the structure as an integer.",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.elements_exclusive": {
    "name": "elements_exclusive",
    "description": "String containing the chemical elements in alphabetical order and\nseparated by a single whitespace. This quantity can be used for\nexclusive element searches where you want to find entries/materials\nwith only certain given elements.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.chemical_formula_descriptive": {
    "name": "chemical_formula_descriptive",
    "description": "The chemical formula for a structure as a string in a form chosen by the API\nimplementation.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.chemical_formula_reduced": {
    "name": "chemical_formula_reduced",
    "description": "Alphabetically sorted chemical formula with reduced integer chemical\nproportion numbers. The proportion number is omitted if it is 1.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.chemical_formula_hill": {
    "name": "chemical_formula_hill",
    "description": "The chemical formula for a structure in Hill form with element\nsymbols followed by non-reduced integer chemical proportion numbers.\nThe proportion number is omitted if it is 1.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.chemical_formula_iupac": {
    "name": "chemical_formula_iupac",
    "description": "Formula where the elements are ordered using a formal list loosely\nbased on electronegativity as defined in the IUPAC nomenclature of\ninorganic chemistry (2005). Contains reduced integer chemical\nproportion numbers where the proportion number is omitted if it is\n1.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.chemical_formula_anonymous": {
    "name": "chemical_formula_anonymous",
    "description": "Formula with the elements ordered by their reduced integer chemical\nproportion number, and the chemical species replaced by\nalphabetically ordered letters. The proportion number is omitted if\nit is 1. E.g.  H2O becomes A2B and H2O2 becomes AB. The letters are\ndrawn from the english alphabet that may be extended by increasing\nthe number of letters, e.g. A, B, ..., Z, Aa, Ab and so on. This\ndefinition is in line with the similarly named OPTIMADE definition.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.chemical_formula_reduced_fragments": {
    "name": "chemical_formula_reduced_fragments",
    "description": "Alphabetically sorted chemical formula with reduced integer chemical\nproportion numbers. The proportion number is omitted if it is 1.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.parent_system": {
    "name": "parent_system",
    "description": "Reference to the parent system.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.child_systems": {
    "name": "child_systems",
    "description": "References to the child systems.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.atomic_fraction": {
    "name": "atomic_fraction",
    "description": "The atomic fraction of this system in the full structure it is contained in.\nPer definition a positive value less than or equal to 1.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.mass_fraction": {
    "name": "mass_fraction",
    "description": "The mass fraction of this system in the full structure it is contained within.\nPer definition a positive value less than or equal to 1.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.n_atoms": {
    "name": "n_atoms",
    "description": "The total number of species (atoms, particles) in the system.",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.sbu_type": {
    "name": "sbu_type",
    "description": "The topological representation of the metal secondary building units (sbus).\nThe shape of most metal sbus are well defined and form the basis of most\n popular MOFs. The most common example is the paddlewheel, rodlike mofs,\n irmofs, uio66",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.largest_cavity_diameter": {
    "name": "largest_cavity_diameter",
    "description": "The largest cavity diameter is the largest sphere that can be inserted in a porous\nsystem without overlapping with any of the atoms in the system.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.pore_limiting_diameter": {
    "name": "pore_limiting_diameter",
    "description": "The pore limiting diameter is the largest sphere that can freely\ndiffuse through the porous network without overlapping with any of the\natoms in the system.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.largest_included_sphere_along_free_sphere_path": {
    "name": "largest_included_sphere_along_free_sphere_path",
    "description": "The largest included sphere along free sphere path is\nlargest sphere that can be inserted in the pore.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.accessible_surface_area": {
    "name": "accessible_surface_area",
    "description": "The surface area accessible is the area that is accessible to guest molecules\nin a porous system. It is generally considered to be the entire surface area\nthat can be spanned by a probe of a specific radius. In NOMAD, by default we use\na probe that has a radius of 1.86 Angstrom, which correspond to the\ncovalent radii of nitrogen gas. For biomolecular system, a radii of\n1.4 Angstrom can be used, which correspond to the covalent radii\nof water.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter ** 2",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.accessible_volume": {
    "name": "accessible_volume",
    "description": "Volume of unoccupied space in a system that can be accessible to\nguest molecules, like solvents.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter ** 3",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.void_fraction": {
    "name": "void_fraction",
    "description": "Ratio of the the volume of the unoccupied space in the system\nto the volume of the entire system. It is a good proxy to\ndetermine how porous a system is. Highly porous systems\noften have a larger void fraction, meanwhile compact or dense\nsystems have smaller void fractions.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.n_channels": {
    "name": "n_channels",
    "description": "Number of channels present in the porous system, which correspond to the number of\npores within the system.",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.sbu_coordination_number": {
    "name": "sbu_coordination_number",
    "description": "The number of connecting point in the secondary building units(sbu), which corresponds to\nthe to the number of point of extension in the secondary building unit. Some common\nterminology include\n1 : monotopic\n2 : ditopic\n3 : tritopic\n4 : tetratopic\n5 : pentatopic",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.elemental_composition.element": {
    "name": "element",
    "description": "The symbol of the element, e.g. 'Pb'.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "Ac",
        "Ag",
        "Al",
        "Am",
        "Ar",
        "As",
        "At",
        "Au",
        "B",
        "Ba",
        "Be",
        "Bh",
        "Bi",
        "Bk",
        "Br",
        "C",
        "Ca",
        "Cd",
        "Ce",
        "Cf",
        "Cl",
        "Cm",
        "Cn",
        "Co",
        "Cr",
        "Cs",
        "Cu",
        "Db",
        "Ds",
        "Dy",
        "Er",
        "Es",
        "Eu",
        "F",
        "Fe",
        "Fl",
        "Fm",
        "Fr",
        "Ga",
        "Gd",
        "Ge",
        "H",
        "He",
        "Hf",
        "Hg",
        "Ho",
        "Hs",
        "I",
        "In",
        "Ir",
        "K",
        "Kr",
        "La",
        "Li",
        "Lr",
        "Lu",
        "Lv",
        "Mc",
        "Md",
        "Mg",
        "Mn",
        "Mo",
        "Mt",
        "N",
        "Na",
        "Nb",
        "Nd",
        "Ne",
        "Nh",
        "Ni",
        "No",
        "Np",
        "O",
        "Og",
        "Os",
        "P",
        "Pa",
        "Pb",
        "Pd",
        "Pm",
        "Po",
        "Pr",
        "Pt",
        "Pu",
        "Ra",
        "Rb",
        "Re",
        "Rf",
        "Rg",
        "Rh",
        "Rn",
        "Ru",
        "S",
        "Sb",
        "Sc",
        "Se",
        "Sg",
        "Si",
        "Sm",
        "Sn",
        "Sr",
        "Ta",
        "Tb",
        "Tc",
        "Te",
        "Th",
        "Ti",
        "Tl",
        "Tm",
        "Ts",
        "U",
        "V",
        "W",
        "Xe",
        "Y",
        "Yb",
        "Zn",
        "Zr"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.elemental_composition.atomic_fraction": {
    "name": "atomic_fraction",
    "description": "The atomic fraction of the element in the system it is contained within.\nPer definition a positive value less than or equal to 1.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.elemental_composition.mass_fraction": {
    "name": "mass_fraction",
    "description": "The mass fraction of the element in the system it is contained within.\nPer definition a positive value less than or equal to 1.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.system_relation.type": {
    "name": "type",
    "description": "The type of relation between a system and it's parent.\n\n| Value | Description |\n| --------- | ----------------------- |\n| `'root'` | System representing the entire structure, has no parent system. |\n| `'subsystem'` | A single logical entity extracted from the parent system. |\n| `'group'` | A logical group of subsystems within the parent, e.g. a group of molecules in MD. |\n| `'primitive_cell'` | The conventional cell from which the parent is constructed from. |\n| `'conventional_cell'` | The primitive cell from which the parent is constructed from. |",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "conventional_cell",
        "group",
        "primitive_cell",
        "root",
        "subsystem"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.cell.a": {
    "name": "a",
    "description": "Length of the first basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.cell.b": {
    "name": "b",
    "description": "Length of the second basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.cell.c": {
    "name": "c",
    "description": "Length of the third basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.cell.alpha": {
    "name": "alpha",
    "description": "Angle between second and third basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "radian",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.cell.beta": {
    "name": "beta",
    "description": "Angle between first and third basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "radian",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.cell.gamma": {
    "name": "gamma",
    "description": "Angle between first and second basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "radian",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.cell.volume": {
    "name": "volume",
    "description": "Volume of the cell.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter ** 3",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.cell.atomic_density": {
    "name": "atomic_density",
    "description": "Atomic density of the material (atoms/volume).'",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "1 / meter ** 3",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.cell.mass_density": {
    "name": "mass_density",
    "description": "Mass density of the material.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "kilogram / meter ** 3",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.symmetry.bravais_lattice": {
    "name": "bravais_lattice",
    "description": "Identifier for the Bravais lattice in Pearson notation. The first lowercase letter\nidentifies the crystal family and can be one of the following: a (triclinic), b\n(monoclinic), o (orthorhombic), t (tetragonal), h (hexagonal) or c (cubic). The\nsecond uppercase letter identifies the centring and can be one of the following: P\n(primitive), S (face centred), I (body centred), R (rhombohedral centring) or F\n(all faces centred).",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "aP",
        "cF",
        "cI",
        "cP",
        "hP",
        "hR",
        "mP",
        "mS",
        "oF",
        "oI",
        "oP",
        "oS",
        "tI",
        "tP"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.symmetry.crystal_system": {
    "name": "crystal_system",
    "description": "Name of the crystal system.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "cubic",
        "hexagonal",
        "monoclinic",
        "orthorhombic",
        "tetragonal",
        "triclinic",
        "trigonal"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.symmetry.hall_number": {
    "name": "hall_number",
    "description": "The Hall number for this system.",
    "type": {
      "type_kind": "numpy",
      "type_data": "int32"
    },
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.symmetry.hall_symbol": {
    "name": "hall_symbol",
    "description": "The Hall symbol for this system.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.symmetry.point_group": {
    "name": "point_group",
    "description": "Symbol of the crystallographic point group in the Hermann-Mauguin notation.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.symmetry.space_group_number": {
    "name": "space_group_number",
    "description": "Specifies the International Union of Crystallography (IUC) number of the 3D space\ngroup of this system.",
    "type": {
      "type_kind": "numpy",
      "type_data": "int32"
    },
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.symmetry.space_group_symbol": {
    "name": "space_group_symbol",
    "description": "The International Union of Crystallography (IUC) short symbol of the 3D\nspace group of this system.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.symmetry.strukturbericht_designation": {
    "name": "strukturbericht_designation",
    "description": "Classification of the material according to the historically grown\n'strukturbericht'.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.symmetry.prototype_label_aflow": {
    "name": "prototype_label_aflow",
    "description": "AFLOW label of the prototype (see\nhttp://aflowlib.org/CrystalDatabase/prototype_index.html) identified on the basis\nof the space_group and normalized_wyckoff.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.symmetry.prototype_name": {
    "name": "prototype_name",
    "description": "A common name for this prototypical structure, e.g. fcc, bcc.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "4-member ring",
        "Heusler",
        "bcc",
        "bct",
        "bct5",
        "clathrate",
        "cuprite",
        "diamond",
        "fcc",
        "fct",
        "half-Heusler",
        "hcp",
        "perovskite",
        "rock salt",
        "rutile",
        "simple cubic",
        "wurtzite",
        "zincblende"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.material.topology.active_orbitals.n_quantum_number": {
    "name": "n_quantum_number",
    "description": "Principal quantum number $n$.",
    "type": {
      "type_kind": "numpy",
      "type_data": "int32"
    },
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.active_orbitals.j_quantum_number": {
    "name": "j_quantum_number",
    "description": "Total angular momentum quantum number $j = |l-s| ... l+s$.\n**Necessary with strong L-S coupling or non-collinear spin systems.**",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "shape": [
      "1..2"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.active_orbitals.mj_quantum_number": {
    "name": "mj_quantum_number",
    "description": "Azimuthal projection of the $j$ vector.\n**Necessary with strong L-S coupling or non-collinear spin systems.**",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "shape": [
      "*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.active_orbitals.degeneracy": {
    "name": "degeneracy",
    "description": "The number of states under the filling constraints applied to the orbital set.\nThis implicitly assumes that all orbitals in the set are degenerate.",
    "type": {
      "type_kind": "numpy",
      "type_data": "int32"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.active_orbitals.n_electrons_excited": {
    "name": "n_electrons_excited",
    "description": "The electron charge excited for modelling purposes.\nChoices that deviate from 0 or 1 typically leverage Janak composition.\nUnless the `initial` state is chosen, the model corresponds to a single electron being excited in physical reality.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.active_orbitals.occupation": {
    "name": "occupation",
    "description": "The total number of electrons within the state (as defined by degeneracy)\nafter exciting the model charge.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.active_orbitals.l_quantum_symbol": {
    "name": "l_quantum_symbol",
    "description": "Azimuthal $l$ in symbolic form.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.active_orbitals.ml_quantum_symbol": {
    "name": "ml_quantum_symbol",
    "description": "Magnetic quantum number $m_l$ in symbolic form.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.material.topology.active_orbitals.ms_quantum_symbol": {
    "name": "ms_quantum_symbol",
    "description": "Spin quantum number $m_s$ in symbolic form.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.method.method_id": {
    "name": "method_id",
    "description": "Identifier for the used method. Only available for a subset of entries\nfor which the methodology has been identified with precision.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "results.method.method_name": {
    "name": "method_name",
    "description": "Common name for the used method.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "BSE",
        "CoreHole",
        "DFT",
        "DMFT",
        "EELS",
        "GW",
        "NMR",
        "TB",
        "XPS",
        "XRD",
        "kMC",
        "quantum cms",
        "unavailable"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.workflow_name": {
    "name": "workflow_name",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.program_name": {
    "name": "program_name",
    "description": "The name of the used program.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.program_version": {
    "name": "program_version",
    "description": "The version of the used program.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.program_version_internal": {
    "name": "program_version_internal",
    "description": "The version tag used internally by the development team.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.dft.basis_set_type": {
    "name": "basis_set_type",
    "description": "The used basis set functions.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "(L)APW+lo",
        "gaussians",
        "not processed",
        "numeric AOs",
        "plane waves",
        "psinc functions",
        "real-space grid",
        "unavailable"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.dft.core_electron_treatment": {
    "name": "core_electron_treatment",
    "description": "How the core electrons are described.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "all electron frozen core",
        "full all electron",
        "pseudopotential",
        "unavailable"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.dft.spin_polarized": {
    "name": "spin_polarized",
    "description": "Whether the calculation is spin-polarized.",
    "type": {
      "type_kind": "python",
      "type_data": "bool"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "results.method.simulation.dft.scf_threshold_energy_change": {
    "name": "scf_threshold_energy_change",
    "description": "Specifies the threshold for the total energy change between two subsequent\nself-consistent field (SCF) iterations. The SCF is considered converged when the\ntotal-energy change between two SCF cycles is below the threshold (possibly in\ncombination with other criteria).",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "joule",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.method.simulation.dft.van_der_Waals_method": {
    "name": "van_der_Waals_method",
    "description": "The used van der Waals method.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.dft.relativity_method": {
    "name": "relativity_method",
    "description": "Describes the relativistic treatment used for the calculation of the final energy\nand related quantities. If skipped or empty, no relativistic treatment is applied.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "pseudo_scalar_relativistic",
        "scalar_relativistic",
        "scalar_relativistic_atomic_ZORA"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.dft.smearing_kind": {
    "name": "smearing_kind",
    "description": "Specifies the kind of smearing on the electron occupation used to calculate the\nfree energy (see energy_free)\n\nValid values are:\n\n| Smearing kind             | Description                       |\n\n| ------------------------- | --------------------------------- |\n\n| `\"empty\"`                 | No smearing is applied            |\n\n| `\"gaussian\"`              | Gaussian smearing                 |\n\n| `\"fermi\"`                 | Fermi smearing                    |\n\n| `\"marzari-vanderbilt\"`    | Marzari-Vanderbilt smearing       |\n\n| `\"methfessel-paxton\"`     | Methfessel-Paxton smearing        |\n\n| `\"tetrahedra\"`            | Interpolation of state energies and occupations\n(ignores smearing_width) |",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.dft.smearing_width": {
    "name": "smearing_width",
    "description": "Specifies the width of the smearing in energy for the electron occupation used to\ncalculate the free energy (see energy_free).\n\n*NOTE:* Not all methods specified in smearing_kind uses this value.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.method.simulation.dft.jacobs_ladder": {
    "name": "jacobs_ladder",
    "description": "Functional classification in line with Jacob's Ladder.\nFor more information, see https://doi.org/10.1063/1.1390175 (original paper);\nhttps://doi.org/10.1103/PhysRevLett.91.146401 (meta-GGA);\nand https://doi.org/10.1063/1.1904565 (hyper-GGA).",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "GGA",
        "LDA",
        "hybrid",
        "hyper-GGA",
        "meta-GGA",
        "not processed",
        "unavailable"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "results.method.simulation.dft.xc_functional_type": {
    "name": "xc_functional_type",
    "description": "Functional classification in line with Jacob's Ladder.\nFor more information, see https://doi.org/10.1063/1.1390175 (original paper);\nhttps://doi.org/10.1103/PhysRevLett.91.146401 (meta-GGA);\nand https://doi.org/10.1063/1.1904565 (hyper-GGA).",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "GGA",
        "LDA",
        "hybrid",
        "hyper-GGA",
        "meta-GGA",
        "not processed",
        "unavailable"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "results.method.simulation.dft.xc_functional_names": {
    "name": "xc_functional_names",
    "description": "The list of libXC functional names that where used in this entry.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.dft.exact_exchange_mixing_factor": {
    "name": "exact_exchange_mixing_factor",
    "description": "Amount of exact exchange mixed in with the XC functional (value range = [0,1]).",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.method.simulation.dft.hubbard_kanamori_model.u_effective": {
    "name": "u_effective",
    "description": "Value of the effective U parameter (u - j).",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "joule",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.method.simulation.dft.hubbard_kanamori_model.u": {
    "name": "u",
    "description": "Value of the (intraorbital) Hubbard interaction",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "joule",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.method.simulation.dft.hubbard_kanamori_model.j": {
    "name": "j",
    "description": "Value of the exchange interaction. In rotational invariant systems, j = jh.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "joule",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.method.simulation.tb.type": {
    "name": "type",
    "description": "Tight-binding model type: Slater Koster fitting, DFTB approximation, xTB perturbation\ntheory, or Wannier projection.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "DFTB",
        "Slater-Koster",
        "Wannier",
        "not processed",
        "xTB"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.tb.localization_type": {
    "name": "localization_type",
    "description": "Localization type of the Wannier orbitals.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "maximally_localized",
        "single_shot"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.gw.type": {
    "name": "type",
    "description": "GW Hedin's self-consistency cycle:\n\n| Name      | Description                      | Reference             |\n\n| --------- | -------------------------------- | --------------------- |\n\n| `'G0W0'`  | single-shot                      | PRB 74, 035101 (2006) |\n\n| `'scGW'`  | self-consistent G and W               | PRB 75, 235102 (2007) |\n\n| `'scGW0'` | self-consistent G with fixed W0  | PRB 54, 8411 (1996)   |\n\n| `'scG0W'` | self-consistent W with fixed G0  | -                     |\n\n| `'ev-scGW0'`  | eigenvalues self-consistent G with fixed W0   | PRB 34, 5390 (1986)   |\n\n| `'ev-scGW'`  | eigenvalues self-consistent G and W   | PRB 74, 045102 (2006)   |\n\n| `'qp-scGW0'`  | quasiparticle self-consistent G with fixed W0 | PRL 99, 115109 (2007) |\n\n| `'qp-scGW'`  | quasiparticle self-consistent G and W | PRL 96, 226402 (2006) |",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "G0W0",
        "ev-scGW",
        "ev-scGW0",
        "qp-scGW",
        "qp-scGW0",
        "scG0W",
        "scGW",
        "scGW0"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.gw.basis_set_type": {
    "name": "basis_set_type",
    "description": "The used basis set functions.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "(L)APW+lo",
        "gaussians",
        "not processed",
        "numeric AOs",
        "plane waves",
        "psinc functions",
        "real-space grid",
        "unavailable"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.gw.starting_point_type": {
    "name": "starting_point_type",
    "description": "The libXC based xc functional classification used in the starting point DFT simulation.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "GGA",
        "HF",
        "LDA",
        "hybrid",
        "hyper-GGA",
        "meta-GGA",
        "not processed",
        "unavailable"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "results.method.simulation.gw.starting_point_names": {
    "name": "starting_point_names",
    "description": "The list of libXC functional names that where used in this entry.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.bse.type": {
    "name": "type",
    "description": "Type of BSE hamiltonian solved:\n\n    H_BSE = H_diagonal + 2 * gx * Hx - gc * Hc\n\nwhere gx, gc specifies the type.\n\nOnline resources for the theory:\n- http://exciting.wikidot.com/carbon-excited-states-from-bse#toc1\n- https://www.vasp.at/wiki/index.php/Bethe-Salpeter-equations_calculations\n- https://docs.abinit.org/theory/bse/\n- https://www.yambo-code.eu/wiki/index.php/Bethe-Salpeter_kernel\n\n| Name | Description |\n\n| --------- | ----------------------- |\n\n| `'Singlet'` | gx = 1, gc = 1 |\n\n| `'Triplet'` | gx = 0, gc = 1 |\n\n| `'IP'` | Independent-particle approach |\n\n| `'RPA'` | Random Phase Approximation |",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "IP",
        "RPA",
        "Singlet",
        "Triplet"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.bse.basis_set_type": {
    "name": "basis_set_type",
    "description": "The used basis set functions.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "(L)APW+lo",
        "gaussians",
        "not processed",
        "numeric AOs",
        "plane waves",
        "psinc functions",
        "real-space grid",
        "unavailable"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.bse.starting_point_type": {
    "name": "starting_point_type",
    "description": "The libXC based xc functional classification used in the starting point DFT simulation.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "GGA",
        "HF",
        "LDA",
        "hybrid",
        "hyper-GGA",
        "meta-GGA",
        "not processed",
        "unavailable"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "results.method.simulation.bse.starting_point_names": {
    "name": "starting_point_names",
    "description": "The list of libXC functional names that where used in this entry.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.bse.solver": {
    "name": "solver",
    "description": "Solver algotithm used to diagonalize the BSE Hamiltonian.\n\n| Name | Description | Reference |\n\n| --------- | ----------------------- | ----------- |\n\n| `'Full-diagonalization'` | Full diagonalization of the BSE Hamiltonian | - |\n\n| `'Lanczos-Haydock'` | Subspace iterative Lanczos-Haydock algorithm | https://doi.org/10.1103/PhysRevB.59.5441 |\n\n| `'GMRES'` | Generalized minimal residual method | https://doi.org/10.1137/0907058 |\n\n| `'SLEPc'` | Scalable Library for Eigenvalue Problem Computations | https://slepc.upv.es/ |\n\n| `'TDA'` | Tamm-Dancoff approximation | https://doi.org/10.1016/S0009-2614(99)01149-5 |",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "Full-diagonalization",
        "GMRES",
        "Lanczos-Haydock",
        "SLEPc",
        "TDA"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.bse.gw_type": {
    "name": "gw_type",
    "description": "GW Hedin's self-consistency cycle:\n\n| Name      | Description                      | Reference             |\n\n| --------- | -------------------------------- | --------------------- |\n\n| `'G0W0'`  | single-shot                      | PRB 74, 035101 (2006) |\n\n| `'scGW'`  | self-consistent G and W               | PRB 75, 235102 (2007) |\n\n| `'scGW0'` | self-consistent G with fixed W0  | PRB 54, 8411 (1996)   |\n\n| `'scG0W'` | self-consistent W with fixed G0  | -                     |\n\n| `'ev-scGW0'`  | eigenvalues self-consistent G with fixed W0   | PRB 34, 5390 (1986)   |\n\n| `'ev-scGW'`  | eigenvalues self-consistent G and W   | PRB 74, 045102 (2006)   |\n\n| `'qp-scGW0'`  | quasiparticle self-consistent G with fixed W0 | PRL 99, 115109 (2007) |\n\n| `'qp-scGW'`  | quasiparticle self-consistent G and W | PRL 96, 226402 (2006) |",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "G0W0",
        "ev-scGW",
        "ev-scGW0",
        "qp-scGW",
        "qp-scGW0",
        "scG0W",
        "scGW",
        "scGW0"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.dmft.impurity_solver_type": {
    "name": "impurity_solver_type",
    "description": "Impurity solver method used in the DMFT loop:\n\n| Name              | Reference                            |\n\n| ----------------- | ------------------------------------ |\n\n| `'CT-INT'`        | Rubtsov et al., JEPT Lett 80 (2004)  |\n\n| `'CT-HYB'`        | Werner et al., PRL 97 (2006)         |\n\n| `'CT-AUX'`        | Gull et al., EPL 82 (2008)           |\n\n| `'ED'`            | Caffarrel et al, PRL 72 (1994)       |\n\n| `'NRG'`           | Bulla et al., RMP 80 (2008)          |\n\n| `'MPS'`           | Ganahl et al., PRB 90 (2014)         |\n\n| `'IPT'`           | Georges et al., PRB 45 (1992)        |\n\n| `'NCA'`           | Pruschke et al., PRB 47 (1993)       |\n\n| `'OCA'`           | Pruschke et al., PRB 47 (1993)       |\n\n| `'slave_bosons'`  | Kotliar et al., PRL 57 (1986)        |\n\n| `'hubbard_I'`     | -                                    |",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "CT-AUX",
        "CT-HYB",
        "CT-INT",
        "ED",
        "IPT",
        "MPS",
        "NCA",
        "NRG",
        "OCA",
        "hubbard_I",
        "slave_bosons"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.dmft.inverse_temperature": {
    "name": "inverse_temperature",
    "description": "Inverse temperature = 1/(kB*T).",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "1 / joule",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.method.simulation.dmft.magnetic_state": {
    "name": "magnetic_state",
    "description": "Magnetic state in which the DMFT calculation is done.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "antiferromagnetic",
        "ferromagnetic",
        "paramagnetic"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.dmft.u": {
    "name": "u",
    "description": "Value of the (intraorbital) Hubbard interaction",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "joule",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.method.simulation.dmft.jh": {
    "name": "jh",
    "description": "Value of the (interorbital) Hund's coupling.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "joule",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.method.simulation.dmft.analytical_continuation": {
    "name": "analytical_continuation",
    "description": "Analytical continuation used to continuate the imaginary space Green's functions into\nthe real frequencies space.\n\n| Name           | Description         | Reference                        |\n\n| -------------- | ------------------- | -------------------------------- |\n\n| `'Pade'` | Pade's approximant  | https://www.sciencedirect.com/science/article/pii/0021999173901277?via%3Dihub |\n\n| `'MaxEnt'` | Maximum Entropy method | https://journals.aps.org/prb/abstract/10.1103/PhysRevB.41.2380 |\n\n| `'SVD'` | Singular value decomposition | https://journals.aps.org/prl/abstract/10.1103/PhysRevLett.75.517 |\n\n| `'Stochastic'` | Stochastic method | https://journals.aps.org/prb/abstract/10.1103/PhysRevB.57.10287 |",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "MaxEnt",
        "Pade",
        "SVD",
        "Stochastic"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "results.method.simulation.precision.k_line_density": {
    "name": "k_line_density",
    "description": "Amount of sampled k-points per unit reciprocal length along each axis.\nContains the least precise density out of all axes.\nShould only be compared between calulations of similar dimensionality.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.method.simulation.precision.native_tier": {
    "name": "native_tier",
    "description": "The code-specific tag indicating the precision used\nfor the basis set and meshes of numerical routines.\n\nSupported codes (with hyperlinks to the relevant documentation):\n- [`VASP`](https://www.vasp.at/wiki/index.php/PREC)\n- `FHI-aims`\n- [`CASTEP`](http://www.tcm.phy.cam.ac.uk/castep/documentation/WebHelp/CASTEP.html#modules/castep/tskcastepsetelecquality.htm?Highlight=ultra-fine)",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "results.method.simulation.precision.basis_set": {
    "name": "basis_set",
    "description": "The type of basis set used by the program.\n\n| Value                          |                       Description |\n| ------------------------------ | --------------------------------- |\n| `'APW'`                        | Augmented plane waves             |\n| `'LAPW'`                       | Linearized augmented plane waves  |\n| `'APW+lo'`             | Augmented plane waves with local orbitals |\n| `'LAPW+lo'` | Linearized augmented plane waves with local orbitals |\n| `'(L)APW'`                     |     A combination of APW and LAPW |\n| `'(L)APW+lo'`  | A combination of APW and LAPW with local orbitals |\n| `'plane waves'`                | Plane waves                       |\n| `'gaussians + plane waves'`    | Basis set of the Quickstep algorithm (DOI: 10.1016/j.cpc.2004.12.014) |\n| `'real-space grid'`            | Real-space grid                   |\n| `'suppport functions'`         | Support functions                 |",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "(L)APW",
        "(L)APW+lo",
        "APW",
        "APW+lo",
        "LAPW",
        "LAPW+lo",
        "atom-centered orbitals",
        "gaussians + plane waves",
        "not processed",
        "plane waves",
        "real-space grid",
        "support functions",
        "unavailable"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.method.simulation.precision.planewave_cutoff": {
    "name": "planewave_cutoff",
    "description": "Spherical cutoff in reciprocal space for a plane-wave basis set. It is the energy\nof the highest plane-wave ($\\frac{\\hbar^2|k+G|^2}{2m_e}$) included in the basis\nset.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "joule",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.method.simulation.precision.apw_cutoff": {
    "name": "apw_cutoff",
    "description": "The spherical cutoff parameter for the interstitial plane waves in the LAPW family.\nThis cutoff is unitless, referring to the product of the smallest muffin-tin radius\nand the length of the cutoff reciprocal vector ($r_{MT} * |K_{cut}|$).",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.method.measurement.xrd.diffraction_method_name": {
    "name": "diffraction_method_name",
    "description": "The diffraction method used to obtain the diffraction pattern.\n| X-Ray Diffraction Method                                   | Description                                                                                                                                                                                                 |\n|------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|\n| **Powder X-Ray Diffraction (PXRD)**                        | The term \"powder\" refers more to the random orientation of small crystallites than to the physical form of the sample. Can be used with non-powder samples if they present random crystallite orientations. |\n| **Single Crystal X-Ray Diffraction (SCXRD)**               | Used for determining the atomic structure of a single crystal.                                                                                                                                              |\n| **High-Resolution X-Ray Diffraction (HRXRD)**              | A technique typically used for detailed characterization of epitaxial thin films using precise diffraction measurements.                                                                                    |\n| **Small-Angle X-Ray Scattering (SAXS)**                    | Used for studying nanostructures in the size range of 1-100 nm. Provides information on particle size, shape, and distribution.                                                                             |\n| **X-Ray Reflectivity (XRR)**                               | Used to study thin film layers, interfaces, and multilayers. Provides info on film thickness, density, and roughness.                                                                                       |\n| **Grazing Incidence X-Ray Diffraction (GIXRD)**            | Primarily used for the analysis of thin films with the incident beam at a fixed shallow angle.                                                                                                              |\n| **Reciprocal Space Mapping (RSM)**                         | High-resolution XRD method to measure diffracted intensity in a 2-dimensional region of reciprocal space. Provides information about the real-structure (lattice mismatch, domain structure, stress and defects) in single-crystalline and epitaxial samples.|",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "Grazing Incidence X-Ray Diffraction (GIXRD)",
        "High-Resolution X-Ray Diffraction (HRXRD)",
        "Powder X-Ray Diffraction (PXRD)",
        "Reciprocal Space Mapping (RSM)",
        "Single Crystal X-Ray Diffraction (SCXRD)",
        "Small-Angle X-Ray Scattering (SAXS)",
        "X-Ray Reflectivity (XRR)",
        "unavailable"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.properties.n_calculations": {
    "name": "n_calculations",
    "description": "The number of performed single configuration calculations.'",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.available_properties": {
    "name": "available_properties",
    "description": "Subset of the property names that are present in this entry.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structural.radial_distribution_function.type": {
    "name": "type",
    "description": "Describes if the observable is calculated at the molecular or atomic level.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "atomic",
        "molecular"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.properties.structural.radial_distribution_function.label": {
    "name": "label",
    "description": "Describes the atoms or molecule types involved in determining the property.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.properties.structural.radial_distribution_function.provenance.label": {
    "name": "label",
    "description": "Class or type of the provenance.\nCan be used to add further description to the provenance.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.structural.radial_distribution_function.provenance.molecular_dynamics.time_step": {
    "name": "time_step",
    "description": "The timestep at which the numerical integration is performed.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "second",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.structural.radial_distribution_function.provenance.molecular_dynamics.ensemble_type": {
    "name": "ensemble_type",
    "description": "The type of thermodynamic ensemble that was simulated.\n\nAllowed values are:\n\n| Thermodynamic Ensemble          | Description                               |\n\n| ---------------------- | ----------------------------------------- |\n\n| `\"NVE\"`           | Constant number of particles, volume, and energy |\n\n| `\"NVT\"`           | Constant number of particles, volume, and temperature |\n\n| `\"NPT\"`           | Constant number of particles, pressure, and temperature |\n\n| `\"NPH\"`           | Constant number of particles, pressure, and enthalpy |",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "NPH",
        "NPT",
        "NVE",
        "NVT"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.structural.radius_of_gyration.kind": {
    "name": "kind",
    "description": "Kind of the quantity.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.properties.structural.radius_of_gyration.label": {
    "name": "label",
    "description": "Describes the atoms or molecule types involved in determining the property.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.properties.structural.radius_of_gyration.provenance.label": {
    "name": "label",
    "description": "Class or type of the provenance.\nCan be used to add further description to the provenance.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.structural.radius_of_gyration.provenance.molecular_dynamics.time_step": {
    "name": "time_step",
    "description": "The timestep at which the numerical integration is performed.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "second",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.structural.radius_of_gyration.provenance.molecular_dynamics.ensemble_type": {
    "name": "ensemble_type",
    "description": "The type of thermodynamic ensemble that was simulated.\n\nAllowed values are:\n\n| Thermodynamic Ensemble          | Description                               |\n\n| ---------------------- | ----------------------------------------- |\n\n| `\"NVE\"`           | Constant number of particles, volume, and energy |\n\n| `\"NVT\"`           | Constant number of particles, volume, and temperature |\n\n| `\"NPT\"`           | Constant number of particles, pressure, and temperature |\n\n| `\"NPH\"`           | Constant number of particles, pressure, and enthalpy |",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "NPH",
        "NPT",
        "NVE",
        "NVT"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.structural.diffraction_pattern.incident_beam_wavelength": {
    "name": "incident_beam_wavelength",
    "description": "The wavelength of the incident beam.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.dynamical.mean_squared_displacement.type": {
    "name": "type",
    "description": "Describes if the observable is calculated at the molecular or atomic level.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "atomic",
        "molecular"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.properties.dynamical.mean_squared_displacement.label": {
    "name": "label",
    "description": "Describes the atoms or molecule types involved in determining the property.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.properties.dynamical.mean_squared_displacement.provenance.label": {
    "name": "label",
    "description": "Class or type of the provenance.\nCan be used to add further description to the provenance.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.dynamical.mean_squared_displacement.provenance.molecular_dynamics.time_step": {
    "name": "time_step",
    "description": "The timestep at which the numerical integration is performed.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "second",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.dynamical.mean_squared_displacement.provenance.molecular_dynamics.ensemble_type": {
    "name": "ensemble_type",
    "description": "The type of thermodynamic ensemble that was simulated.\n\nAllowed values are:\n\n| Thermodynamic Ensemble          | Description                               |\n\n| ---------------------- | ----------------------------------------- |\n\n| `\"NVE\"`           | Constant number of particles, volume, and energy |\n\n| `\"NVT\"`           | Constant number of particles, volume, and temperature |\n\n| `\"NPT\"`           | Constant number of particles, pressure, and temperature |\n\n| `\"NPH\"`           | Constant number of particles, pressure, and enthalpy |",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "NPH",
        "NPT",
        "NVE",
        "NVT"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.structures.structure_original.nperiodic_dimensions": {
    "name": "nperiodic_dimensions",
    "description": "An integer specifying the number of periodic dimensions in the\nstructure, equivalent to the number of non-zero entries in\ndimension_types.",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_original.n_sites": {
    "name": "n_sites",
    "description": "An integer specifying the length of the cartesian_site_positions property.",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_original.cell_volume": {
    "name": "cell_volume",
    "description": "Volume of the cell.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter ** 3",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_original.lattice_parameters.a": {
    "name": "a",
    "description": "Length of the first basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_original.lattice_parameters.b": {
    "name": "b",
    "description": "Length of the second basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_original.lattice_parameters.c": {
    "name": "c",
    "description": "Length of the third basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_original.lattice_parameters.alpha": {
    "name": "alpha",
    "description": "Angle between second and third basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "radian",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_original.lattice_parameters.beta": {
    "name": "beta",
    "description": "Angle between first and third basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "radian",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_original.lattice_parameters.gamma": {
    "name": "gamma",
    "description": "Angle between first and second basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "radian",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_conventional.nperiodic_dimensions": {
    "name": "nperiodic_dimensions",
    "description": "An integer specifying the number of periodic dimensions in the\nstructure, equivalent to the number of non-zero entries in\ndimension_types.",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_conventional.n_sites": {
    "name": "n_sites",
    "description": "An integer specifying the length of the cartesian_site_positions property.",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_conventional.cell_volume": {
    "name": "cell_volume",
    "description": "Volume of the cell.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter ** 3",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_conventional.lattice_parameters.a": {
    "name": "a",
    "description": "Length of the first basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_conventional.lattice_parameters.b": {
    "name": "b",
    "description": "Length of the second basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_conventional.lattice_parameters.c": {
    "name": "c",
    "description": "Length of the third basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_conventional.lattice_parameters.alpha": {
    "name": "alpha",
    "description": "Angle between second and third basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "radian",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_conventional.lattice_parameters.beta": {
    "name": "beta",
    "description": "Angle between first and third basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "radian",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_conventional.lattice_parameters.gamma": {
    "name": "gamma",
    "description": "Angle between first and second basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "radian",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_primitive.nperiodic_dimensions": {
    "name": "nperiodic_dimensions",
    "description": "An integer specifying the number of periodic dimensions in the\nstructure, equivalent to the number of non-zero entries in\ndimension_types.",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_primitive.n_sites": {
    "name": "n_sites",
    "description": "An integer specifying the length of the cartesian_site_positions property.",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_primitive.cell_volume": {
    "name": "cell_volume",
    "description": "Volume of the cell.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter ** 3",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_primitive.lattice_parameters.a": {
    "name": "a",
    "description": "Length of the first basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_primitive.lattice_parameters.b": {
    "name": "b",
    "description": "Length of the second basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_primitive.lattice_parameters.c": {
    "name": "c",
    "description": "Length of the third basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_primitive.lattice_parameters.alpha": {
    "name": "alpha",
    "description": "Angle between second and third basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "radian",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_primitive.lattice_parameters.beta": {
    "name": "beta",
    "description": "Angle between first and third basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "radian",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.structures.structure_primitive.lattice_parameters.gamma": {
    "name": "gamma",
    "description": "Angle between first and second basis vector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "radian",
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.electronic.band_gap.index": {
    "name": "index",
    "description": "The spin channel index.",
    "type": {
      "type_kind": "numpy",
      "type_data": "int32"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.electronic.band_gap.value": {
    "name": "value",
    "description": "The actual value of the band gap. Value of zero indicates a vanishing band gap and\nis distinct from sources lacking any band gap measurement or calculation.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "joule",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.electronic.band_gap.type": {
    "name": "type",
    "description": "Band gap type.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "direct",
        "indirect"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.electronic.band_gap.provenance.label": {
    "name": "label",
    "description": "Class or type of the provenance.\nCan be used to add further description to the provenance.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.electronic.dos_electronic.spin_polarized": {
    "name": "spin_polarized",
    "description": "Whether the DOS is spin-polarized, i.e. is contains channels for both\nspin values.",
    "type": {
      "type_kind": "python",
      "type_data": "bool"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.electronic.dos_electronic.band_gap.index": {
    "name": "index",
    "description": "The spin channel index.",
    "type": {
      "type_kind": "numpy",
      "type_data": "int32"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.electronic.dos_electronic.band_gap.value": {
    "name": "value",
    "description": "The actual value of the band gap. Value of zero indicates a vanishing band gap and\nis distinct from sources lacking any band gap measurement or calculation.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "joule",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.electronic.dos_electronic.band_gap.type": {
    "name": "type",
    "description": "Band gap type.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "direct",
        "indirect"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.electronic.dos_electronic.band_gap.provenance.label": {
    "name": "label",
    "description": "Class or type of the provenance.\nCan be used to add further description to the provenance.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.electronic.dos_electronic_new.spin_polarized": {
    "name": "spin_polarized",
    "description": "Whether the DOS is spin-polarized, i.e. is contains channels for both\nspin values.",
    "type": {
      "type_kind": "python",
      "type_data": "bool"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.electronic.dos_electronic_new.has_projected": {
    "name": "has_projected",
    "description": "Whether the DOS has information about projections (species-, atom-, and/or orbital-\nprojected).",
    "type": {
      "type_kind": "python",
      "type_data": "bool"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.electronic.dos_electronic_new.data.band_gap.index": {
    "name": "index",
    "description": "The spin channel index.",
    "type": {
      "type_kind": "numpy",
      "type_data": "int32"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.electronic.dos_electronic_new.data.band_gap.value": {
    "name": "value",
    "description": "The actual value of the band gap. Value of zero indicates a vanishing band gap and\nis distinct from sources lacking any band gap measurement or calculation.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "joule",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.electronic.dos_electronic_new.data.band_gap.type": {
    "name": "type",
    "description": "Band gap type.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "direct",
        "indirect"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.electronic.dos_electronic_new.data.band_gap.provenance.label": {
    "name": "label",
    "description": "Class or type of the provenance.\nCan be used to add further description to the provenance.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.electronic.band_structure_electronic.spin_polarized": {
    "name": "spin_polarized",
    "description": "Whether the band structure is spin-polarized, i.e. is contains channels\nfor both spin values.",
    "type": {
      "type_kind": "python",
      "type_data": "bool"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.electronic.band_structure_electronic.band_gap.index": {
    "name": "index",
    "description": "The spin channel index.",
    "type": {
      "type_kind": "numpy",
      "type_data": "int32"
    },
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.electronic.band_structure_electronic.band_gap.value": {
    "name": "value",
    "description": "The actual value of the band gap. Value of zero indicates a vanishing band gap and\nis distinct from sources lacking any band gap measurement or calculation.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "joule",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.electronic.band_structure_electronic.band_gap.type": {
    "name": "type",
    "description": "Band gap type.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "direct",
        "indirect"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.electronic.band_structure_electronic.band_gap.provenance.label": {
    "name": "label",
    "description": "Class or type of the provenance.\nCan be used to add further description to the provenance.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.magnetic.spin_spin_coupling.source": {
    "name": "source",
    "description": "Identifier for the source of the data: 'experiment' or 'simulation'.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "experiment",
        "simulation"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.properties.magnetic.magnetic_susceptibility.source": {
    "name": "source",
    "description": "Identifier for the source of the data: 'experiment' or 'simulation'.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "experiment",
        "simulation"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.properties.optoelectronic.solar_cell.efficiency": {
    "name": "efficiency",
    "description": "Power conversion effciency of a solar cell in percentage %.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.optoelectronic.solar_cell.fill_factor": {
    "name": "fill_factor",
    "description": "Fill factor of a solar cell in absolute values (from 0 to 1).",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.optoelectronic.solar_cell.open_circuit_voltage": {
    "name": "open_circuit_voltage",
    "description": "Open circuit voltage of a solar cell.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "volt",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.optoelectronic.solar_cell.short_circuit_current_density": {
    "name": "short_circuit_current_density",
    "description": "Short circuit current density of a solar cell.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "ampere / meter ** 2",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.optoelectronic.solar_cell.illumination_intensity": {
    "name": "illumination_intensity",
    "description": "The light intensity during the IV measurement.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "watt / meter ** 2",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.optoelectronic.solar_cell.device_area": {
    "name": "device_area",
    "description": "The total area of the cell during IV and stability measurements under illumination.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter ** 2",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.optoelectronic.solar_cell.device_architecture": {
    "name": "device_architecture",
    "description": "Device architecture of the solar cell. Examples are:\n`pn-Heterojunction`, `pin`, `nip`, ...",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.properties.optoelectronic.solar_cell.device_stack": {
    "name": "device_stack",
    "description": "Layers of the entire device.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.properties.optoelectronic.solar_cell.absorber": {
    "name": "absorber",
    "description": "Absorber layers used in the solar cell.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.properties.optoelectronic.solar_cell.absorber_fabrication": {
    "name": "absorber_fabrication",
    "description": "Technique describing the fabrication of the absorber layer. Examples are:\n`Spin-coating`, `Evaporation`, `Doctor blading`, ...",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.properties.optoelectronic.solar_cell.electron_transport_layer": {
    "name": "electron_transport_layer",
    "description": "Electron selective contact layers used in the solar cell.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.properties.optoelectronic.solar_cell.hole_transport_layer": {
    "name": "hole_transport_layer",
    "description": "Hole selective contact layers used in the solar cell.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.properties.optoelectronic.solar_cell.substrate": {
    "name": "substrate",
    "description": "Substrate layers used in the solar cell.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.properties.optoelectronic.solar_cell.back_contact": {
    "name": "back_contact",
    "description": "Back contact layers used in the solar cell.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.properties.catalytic.reaction.name": {
    "name": "name",
    "description": "Name of the catalytic test reaction.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.properties.catalytic.reaction.type": {
    "name": "type",
    "description": "Classification of the catalytic test reaction such as Oxidation, Hydrogenation,\nIsomerization, Coupling...",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.properties.catalytic.reaction.reactants.name": {
    "name": "name",
    "description": "IUPAC name of the reagent.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.properties.catalytic.reaction.reactants.gas_concentration_in": {
    "name": "gas_concentration_in",
    "description": "Volumetric concentration (fraction) of the reagent in the feed gas.\nShould be a value between 0 and 1.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "shape": [
      "*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.catalytic.reaction.reactants.gas_concentration_out": {
    "name": "gas_concentration_out",
    "description": "Volumetric concentration (fraction) of the reagent after the reactor.\nShould be a value between 0 and 1.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "shape": [
      "*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.catalytic.reaction.reactants.conversion": {
    "name": "conversion",
    "description": "Conversion of the reactant, in %.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "shape": [
      "*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.catalytic.reaction.products.name": {
    "name": "name",
    "description": "Name of the product, preferably the IUPAC name.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.properties.catalytic.reaction.products.gas_concentration_in": {
    "name": "gas_concentration_in",
    "description": "Volumetric concentration (fraction) of the reagent in the feed gas.\nShould be a value between 0 and 1.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "shape": [
      "*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.catalytic.reaction.products.gas_concentration_out": {
    "name": "gas_concentration_out",
    "description": "Volumetric concentration (fraction) of the reagent after the reactor.\nShould be a value between 0 and 1.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "shape": [
      "*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.catalytic.reaction.products.selectivity": {
    "name": "selectivity",
    "description": "Selectivity of the product, in %.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "shape": [
      "*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.catalytic.reaction.products.space_time_yield": {
    "name": "space_time_yield",
    "description": "Space-time-yield of the product, in mass product per mass catalyst per time.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "1 / second",
    "shape": [
      "*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.catalytic.reaction.rates.name": {
    "name": "name",
    "description": "IUPAC name of the reagent whose rate is captured.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.properties.catalytic.reaction.rates.reaction_rate": {
    "name": "reaction_rate",
    "description": "The rate of the number of reactant or product molecules converted/produced,\nper mass of total catalyst, per time.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "mole / gram / second",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.catalytic.reaction.rates.specific_mass_rate": {
    "name": "specific_mass_rate",
    "description": "The specific rate of the reactant, per mass of active catalyst component\n(e.g. metal).",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "mole / gram / second",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.catalytic.reaction.rates.specific_surface_area_rate": {
    "name": "specific_surface_area_rate",
    "description": "The specific rate of the reactant, per surface area of active catalyst.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "mole / meter ** 2 / second",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.catalytic.reaction.rates.turnover_frequency": {
    "name": "turnover_frequency",
    "description": "The turnover frequency, calculated from mol of reactant or product per\nnumber of sites over time.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "1 / second",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.catalytic.reaction.reaction_conditions.temperature": {
    "name": "temperature",
    "description": "The reaction temperature(s) in the catalytic reactor during a chemical reaction.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "kelvin",
    "shape": [
      "*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.catalytic.reaction.reaction_conditions.pressure": {
    "name": "pressure",
    "description": "The pressure during the catalytic test reaction.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "pascal",
    "shape": [
      "*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.catalytic.reaction.reaction_conditions.weight_hourly_space_velocity": {
    "name": "weight_hourly_space_velocity",
    "description": "The weight hourly space velocity in 1/time (gas flow per catalyst mass).",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "milliliter / gram / second",
    "shape": [
      "*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.catalytic.reaction.reaction_conditions.gas_hourly_space_velocity": {
    "name": "gas_hourly_space_velocity",
    "description": "The gas hourly space velocity in 1/time (gas flow per catalyst volume).",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "1 / second",
    "shape": [
      "*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.catalytic.reaction.reaction_conditions.flow_rate": {
    "name": "flow_rate",
    "description": "The volumetric gas flow in volume per time.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter ** 3 / second",
    "shape": [
      "*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.catalytic.reaction.reaction_conditions.time_on_stream": {
    "name": "time_on_stream",
    "description": "The time on stream of the catalyst in the catalytic reaction.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "second",
    "shape": [
      "*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.catalytic.reaction.reaction_mechanism.initial_states": {
    "name": "initial_states",
    "description": "The names of reactants of the reaction or elementary step.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.properties.catalytic.reaction.reaction_mechanism.final_states": {
    "name": "final_states",
    "description": "The names of products of the reaction or elementary step.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.properties.catalytic.reaction.reaction_mechanism.reaction_enthalpy": {
    "name": "reaction_enthalpy",
    "description": "The reaction enthalpy of the reaction or reaction step.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "joule",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.catalytic.reaction.reaction_mechanism.activation_energy": {
    "name": "activation_energy",
    "description": "The (apparent) activation energy of the catalyzed reaction or reaction step.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "joule",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.catalytic.catalyst.catalyst_name": {
    "name": "catalyst_name",
    "description": "Custom name of catalyst.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.properties.catalytic.catalyst.preparation_method": {
    "name": "preparation_method",
    "description": "The main preparation method of the catalyst sample.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.properties.catalytic.catalyst.catalyst_type": {
    "name": "catalyst_type",
    "description": "The type of catalyst, wether metal or oxide, model, bulk, supported, ect.\nMultiple values can apply.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.properties.catalytic.catalyst.characterization_methods": {
    "name": "characterization_methods",
    "description": "A list of methods used to characterize the catalyst sample.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "results.properties.catalytic.catalyst.surface_area": {
    "name": "surface_area",
    "description": "The surface area per catalyst mass.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter ** 2 / gram",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.mechanical.energy_volume_curve.type": {
    "name": "type",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "birch_euler",
        "birch_lagrange",
        "birch_murnaghan",
        "mie_gruneisen",
        "murnaghan",
        "pack_evans_james",
        "pourier_tarantola",
        "raw",
        "tait",
        "vinet"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.properties.mechanical.bulk_modulus.type": {
    "name": "type",
    "description": "Describes the methodology for obtaining the value.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "birch_euler",
        "birch_lagrange",
        "birch_murnaghan",
        "mie_gruneisen",
        "murnaghan",
        "pack_evans_james",
        "pourier_tarantola",
        "reuss_average",
        "tait",
        "vinet",
        "voigt_average",
        "voigt_reuss_hill_average"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.properties.mechanical.bulk_modulus.value": {
    "name": "value",
    "description": "Bulk modulus value.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "pascal",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.mechanical.shear_modulus.type": {
    "name": "type",
    "description": "Describes the methodology for obtaining the value.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "reuss_average",
        "voigt_average",
        "voigt_reuss_hill_average"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.properties.mechanical.shear_modulus.value": {
    "name": "value",
    "description": "Shear modulus value.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "pascal",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.thermodynamic.trajectory.available_properties": {
    "name": "available_properties",
    "description": "Subset of the property names that are present in this trajectory.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "energy_potential",
        "pressure",
        "temperature",
        "volume"
      ]
    },
    "shape": [
      "0..*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.thermodynamic.trajectory.provenance.label": {
    "name": "label",
    "description": "Class or type of the provenance.\nCan be used to add further description to the provenance.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.thermodynamic.trajectory.provenance.molecular_dynamics.time_step": {
    "name": "time_step",
    "description": "The timestep at which the numerical integration is performed.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "second",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.thermodynamic.trajectory.provenance.molecular_dynamics.ensemble_type": {
    "name": "ensemble_type",
    "description": "The type of thermodynamic ensemble that was simulated.\n\nAllowed values are:\n\n| Thermodynamic Ensemble          | Description                               |\n\n| ---------------------- | ----------------------------------------- |\n\n| `\"NVE\"`           | Constant number of particles, volume, and energy |\n\n| `\"NVT\"`           | Constant number of particles, volume, and temperature |\n\n| `\"NPT\"`           | Constant number of particles, pressure, and temperature |\n\n| `\"NPH\"`           | Constant number of particles, pressure, and enthalpy |",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "NPH",
        "NPT",
        "NVE",
        "NVT"
      ]
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.spectroscopic.spectra.type": {
    "name": "type",
    "description": "Identifier for the methodology done to obtain the spectra data: EELS, XAS, XPS, etc.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "EELS",
        "EXAFS",
        "RXIS",
        "XANES",
        "XAS",
        "XES",
        "XPS",
        "unavailable"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.properties.spectroscopic.spectra.label": {
    "name": "label",
    "description": "Identifier for the source of the spectra data, either 'computation' or 'experiment'.",
    "type": {
      "type_kind": "enum",
      "type_data": [
        "computation",
        "experiment"
      ]
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.properties.spectroscopic.spectra.provenance.label": {
    "name": "label",
    "description": "Class or type of the provenance.\nCan be used to add further description to the provenance.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.spectroscopic.spectra.provenance.eels.detector_type": {
    "name": "detector_type",
    "description": "Detector type.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": false,
    "repeats": true,
    "suggestion": true
  },
  "results.properties.spectroscopic.spectra.provenance.eels.resolution": {
    "name": "resolution",
    "description": "Energy resolution of the detector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "joule",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.spectroscopic.spectra.provenance.eels.max_energy": {
    "name": "max_energy",
    "description": "Maximum energy of the detector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "joule",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.spectroscopic.spectra.provenance.eels.min_energy": {
    "name": "min_energy",
    "description": "Minimum energy of the detector.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "joule",
    "aggregatable": false,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.spectroscopic.spectra.provenance.electronic_structure.label": {
    "name": "label",
    "description": "Class or type of the provenance.\nCan be used to add further description to the provenance.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [],
    "aggregatable": true,
    "dynamic": false,
    "repeats": true
  },
  "results.properties.geometry_optimization.convergence_tolerance_energy_difference": {
    "name": "convergence_tolerance_energy_difference",
    "description": "The input energy difference tolerance criterion.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "joule",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.geometry_optimization.convergence_tolerance_force_maximum": {
    "name": "convergence_tolerance_force_maximum",
    "description": "The input maximum net force tolerance criterion.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "newton",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.geometry_optimization.final_force_maximum": {
    "name": "final_force_maximum",
    "description": "The maximum net force in the last optimization step.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "newton",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.geometry_optimization.final_energy_difference": {
    "name": "final_energy_difference",
    "description": "The difference in the energy_total between the last two steps during\noptimization.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "joule",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.properties.geometry_optimization.final_displacement_maximum": {
    "name": "final_displacement_maximum",
    "description": "The maximum displacement in the last optimization step with respect to previous.",
    "type": {
      "type_kind": "numpy",
      "type_data": "float64"
    },
    "unit": "meter",
    "shape": [],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.eln.sections": {
    "name": "sections",
    "description": "The type of sections used in entries to search for. By default these are the names\nof the used section definitions.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "results.eln.tags": {
    "name": "tags",
    "description": "Short tags that are useful to quickly search based on various\nuser defined criteria.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "results.eln.names": {
    "name": "names",
    "description": "Short human readable and descriptive names that appear in\nELN entries.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.eln.descriptions": {
    "name": "descriptions",
    "description": "'Human descriptions that appear in ELN entries.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": false,
    "dynamic": false,
    "repeats": false
  },
  "results.eln.instruments": {
    "name": "instruments",
    "description": "The name or type of instrument used in an activity, e.g. process or\nmeasurement.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "results.eln.methods": {
    "name": "methods",
    "description": "The name or the applied method in an activity, e.g. process or measurement",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false
  },
  "results.eln.lab_ids": {
    "name": "lab_ids",
    "description": "The laboratory specific id for any item, e.g. sample, chemical, instrument.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "shape": [
      "*"
    ],
    "aggregatable": true,
    "dynamic": false,
    "repeats": false,
    "suggestion": true
  },
  "data.name#simulationworkflowschema.general.SimulationWorkflow": {
    "name": "name",
    "description": "A name of the task. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": false,
    "schema": "simulationworkflowschema.general.SimulationWorkflow"
  },
  "data.inputs.name#simulationworkflowschema.general.SimulationWorkflow": {
    "name": "name",
    "description": "Name of the link. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.SimulationWorkflow"
  },
  "data.outputs.name#simulationworkflowschema.general.SimulationWorkflow": {
    "name": "name",
    "description": "Name of the link. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.SimulationWorkflow"
  },
  "data.tasks.name#simulationworkflowschema.general.SimulationWorkflow": {
    "name": "name",
    "description": "A name of the task. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.SimulationWorkflow"
  },
  "data.tasks.inputs.name#simulationworkflowschema.general.SimulationWorkflow": {
    "name": "name",
    "description": "Name of the link. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.SimulationWorkflow"
  },
  "data.tasks.outputs.name#simulationworkflowschema.general.SimulationWorkflow": {
    "name": "name",
    "description": "Name of the link. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.SimulationWorkflow"
  },
  "data.results.n_calculations#simulationworkflowschema.general.SimulationWorkflow": {
    "name": "n_calculations",
    "description": "Number of calculations in workflow.",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "shape": [],
    "aggregatable": false,
    "dynamic": true,
    "repeats": false,
    "schema": "simulationworkflowschema.general.SimulationWorkflow"
  },
  "data.name#simulationworkflowschema.general.ParallelSimulation": {
    "name": "name",
    "description": "A name of the task. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": false,
    "schema": "simulationworkflowschema.general.ParallelSimulation"
  },
  "data.inputs.name#simulationworkflowschema.general.ParallelSimulation": {
    "name": "name",
    "description": "Name of the link. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.ParallelSimulation"
  },
  "data.outputs.name#simulationworkflowschema.general.ParallelSimulation": {
    "name": "name",
    "description": "Name of the link. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.ParallelSimulation"
  },
  "data.tasks.name#simulationworkflowschema.general.ParallelSimulation": {
    "name": "name",
    "description": "A name of the task. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.ParallelSimulation"
  },
  "data.tasks.inputs.name#simulationworkflowschema.general.ParallelSimulation": {
    "name": "name",
    "description": "Name of the link. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.ParallelSimulation"
  },
  "data.tasks.outputs.name#simulationworkflowschema.general.ParallelSimulation": {
    "name": "name",
    "description": "Name of the link. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.ParallelSimulation"
  },
  "data.results.n_calculations#simulationworkflowschema.general.ParallelSimulation": {
    "name": "n_calculations",
    "description": "Number of calculations in workflow.",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "shape": [],
    "aggregatable": false,
    "dynamic": true,
    "repeats": false,
    "schema": "simulationworkflowschema.general.ParallelSimulation"
  },
  "data.name#simulationworkflowschema.general.SerialSimulation": {
    "name": "name",
    "description": "A name of the task. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": false,
    "schema": "simulationworkflowschema.general.SerialSimulation"
  },
  "data.inputs.name#simulationworkflowschema.general.SerialSimulation": {
    "name": "name",
    "description": "Name of the link. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.SerialSimulation"
  },
  "data.outputs.name#simulationworkflowschema.general.SerialSimulation": {
    "name": "name",
    "description": "Name of the link. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.SerialSimulation"
  },
  "data.tasks.name#simulationworkflowschema.general.SerialSimulation": {
    "name": "name",
    "description": "A name of the task. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.SerialSimulation"
  },
  "data.tasks.inputs.name#simulationworkflowschema.general.SerialSimulation": {
    "name": "name",
    "description": "Name of the link. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.SerialSimulation"
  },
  "data.tasks.outputs.name#simulationworkflowschema.general.SerialSimulation": {
    "name": "name",
    "description": "Name of the link. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.SerialSimulation"
  },
  "data.results.n_calculations#simulationworkflowschema.general.SerialSimulation": {
    "name": "n_calculations",
    "description": "Number of calculations in workflow.",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "shape": [],
    "aggregatable": false,
    "dynamic": true,
    "repeats": false,
    "schema": "simulationworkflowschema.general.SerialSimulation"
  },
  "data.name#simulationworkflowschema.general.BeyondDFT": {
    "name": "name",
    "description": "A name of the task. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": false,
    "schema": "simulationworkflowschema.general.BeyondDFT"
  },
  "data.inputs.name#simulationworkflowschema.general.BeyondDFT": {
    "name": "name",
    "description": "Name of the link. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.BeyondDFT"
  },
  "data.outputs.name#simulationworkflowschema.general.BeyondDFT": {
    "name": "name",
    "description": "Name of the link. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.BeyondDFT"
  },
  "data.tasks.name#simulationworkflowschema.general.BeyondDFT": {
    "name": "name",
    "description": "A name of the task. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.BeyondDFT"
  },
  "data.tasks.inputs.name#simulationworkflowschema.general.BeyondDFT": {
    "name": "name",
    "description": "Name of the link. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.BeyondDFT"
  },
  "data.tasks.outputs.name#simulationworkflowschema.general.BeyondDFT": {
    "name": "name",
    "description": "Name of the link. Will be used as a label for the input or output in workflow representations.",
    "type": {
      "type_kind": "python",
      "type_data": "str"
    },
    "aggregatable": true,
    "dynamic": true,
    "repeats": true,
    "schema": "simulationworkflowschema.general.BeyondDFT"
  },
  "data.results.n_calculations#simulationworkflowschema.general.BeyondDFT": {
    "name": "n_calculations",
    "description": "Number of calculations in workflow.",
    "type": {
      "type_kind": "python",
      "type_data": "int"
    },
    "shape": [],
    "aggregatable": false,
    "dynamic": true,
    "repeats": false,
    "schema": "simulationworkflowschema.general.BeyondDFT"
  },
  "results.material": {
    "name": "material",
    "description": "\n        Section containing information on the material composition and structure.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.material.elemental_composition": {
    "name": "elemental_composition",
    "description": "\n        Section containing information about the concentration of an element,\n        given by its atomic and mass fraction within the system or material.\n        ",
    "nested": true,
    "repeats": true
  },
  "results.material.symmetry": {
    "name": "symmetry",
    "description": "\n        Section containing information about the symmetry of the material. All\n        of these properties are derived by running a symmetry analysis on a\n        representative geometry from the original data. This original geometry\n        is stored in results.properties together with the primitive and\n        conventional structures.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.material.topology": {
    "name": "topology",
    "description": "\n        Describes a a structural part that has been identified within the entry.\n        May be related to other systems.\n        ",
    "nested": true,
    "repeats": true
  },
  "results.material.topology.atoms": {
    "name": "atoms",
    "description": "Describes the atomic structure of the physical system. This includes the atom positions, lattice vectors, etc.",
    "nested": false,
    "repeats": true
  },
  "results.material.topology.elemental_composition": {
    "name": "elemental_composition",
    "description": "\n        Section containing information about the concentration of an element,\n        given by its atomic and mass fraction within the system or material.\n        ",
    "nested": true,
    "repeats": true
  },
  "results.material.topology.system_relation": {
    "name": "system_relation",
    "description": "Contains information about the relation between two different systems.",
    "nested": false,
    "repeats": true
  },
  "results.material.topology.cell": {
    "name": "cell",
    "description": "\n        Properties of a unit cell.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.material.topology.symmetry": {
    "name": "symmetry",
    "description": "\n        Section containing information about the symmetry properties of a\n        conventional cell related to a system.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.material.topology.symmetry.wyckoff_sets": {
    "name": "wyckoff_sets",
    "description": "\n        Section for storing Wyckoff set information. Only available for\n        conventional cells that have undergone symmetry analysis.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.material.topology.metal_coordination": {
    "name": "metal_coordination",
    "description": "Coordination number of an element, which represents the number of atoms directly bonded to the element.",
    "nested": false,
    "repeats": true
  },
  "results.material.topology.active_orbitals": {
    "name": "active_orbitals",
    "nested": false,
    "repeats": true
  },
  "results.method": {
    "name": "method",
    "description": "\n        Contains a summary of the methodology that has been used in this entry.\n        This methodology applies to all of the reported properties and\n        determines the result of a single energy evalution. The individual\n        properties may be further methodological details affect e.g. the\n        sampling.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.method.simulation": {
    "name": "simulation",
    "description": "\n        Contains method details for a simulation entry.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.method.simulation.dft": {
    "name": "dft",
    "description": "\n        Methodology for a DFT calculation.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.method.simulation.dft.hubbard_kanamori_model": {
    "name": "hubbard_kanamori_model",
    "description": "Setup of the Hubbard model used in DFT+U",
    "nested": true,
    "repeats": true
  },
  "results.method.simulation.tb": {
    "name": "tb",
    "description": "\n        Methodology for a Tight-Binding calculation.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.method.simulation.gw": {
    "name": "gw",
    "description": "\n        Methodology for a GW calculation.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.method.simulation.bse": {
    "name": "bse",
    "description": "\n        Methodology for a BSE calculation.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.method.simulation.dmft": {
    "name": "dmft",
    "description": "\n        Methodology for a DMFT calculation.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.method.simulation.quantum_cms": {
    "name": "quantum_cms",
    "nested": false,
    "repeats": false
  },
  "results.method.simulation.quantum_cms.quantum_circuit": {
    "name": "quantum_circuit",
    "nested": false
  },
  "results.method.simulation.precision": {
    "name": "precision",
    "description": "\n        Contains parameters for controlling or evaluating the convergence of the electronic structure.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.method.measurement": {
    "name": "measurement",
    "description": "\n        Contains method details for a measurement entry.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.method.measurement.xrd": {
    "name": "xrd",
    "description": "\n        Methodology for an X-Ray Diffraction measurement.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties": {
    "name": "properties",
    "description": "\n        Contains the physical properties that have been calculated or used in\n        this entry.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.structural": {
    "name": "structural",
    "description": "\n        Structural properties.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.structural.radial_distribution_function": {
    "name": "radial_distribution_function",
    "description": "\n        Radial distribution function.\n        ",
    "nested": true,
    "repeats": true
  },
  "results.properties.structural.radial_distribution_function.provenance": {
    "name": "provenance",
    "description": "\n        Contains provenance information for properties derived from molecular\n        dynamics simulations.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.structural.radial_distribution_function.provenance.molecular_dynamics": {
    "name": "molecular_dynamics",
    "description": "\n        Methodology for molecular dynamics.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.structural.radius_of_gyration": {
    "name": "radius_of_gyration",
    "description": "\n        Contains Radius of Gyration values as a trajectory.\n        ",
    "nested": true,
    "repeats": true
  },
  "results.properties.structural.radius_of_gyration.provenance": {
    "name": "provenance",
    "description": "\n        Contains provenance information for properties derived from molecular\n        dynamics simulations.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.structural.radius_of_gyration.provenance.molecular_dynamics": {
    "name": "molecular_dynamics",
    "description": "\n        Methodology for molecular dynamics.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.structural.diffraction_pattern": {
    "name": "diffraction_pattern",
    "description": "\n        Diffraction pattern.\n        ",
    "nested": true,
    "repeats": true
  },
  "results.properties.dynamical": {
    "name": "dynamical",
    "description": "\n        Dynamical properties.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.dynamical.mean_squared_displacement": {
    "name": "mean_squared_displacement",
    "description": "\n        Mean Squared Displacements.\n        ",
    "nested": true,
    "repeats": true
  },
  "results.properties.dynamical.mean_squared_displacement.provenance": {
    "name": "provenance",
    "description": "\n        Contains provenance information for properties derived from molecular\n        dynamics simulations.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.dynamical.mean_squared_displacement.provenance.molecular_dynamics": {
    "name": "molecular_dynamics",
    "description": "\n        Methodology for molecular dynamics.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.structures": {
    "name": "structures",
    "description": "\n        Contains full atomistic representations of the material in different\n        forms.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.structures.structure_original": {
    "name": "structure_original",
    "description": "\n        Describes an atomistic structure.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.structures.structure_original.species": {
    "name": "species",
    "description": "Used to describe the species of the sites of this structure. Species can be pure chemical elements, or virtual-crystal atoms representing a statistical occupation of a\ngiven site by multiple chemical elements.",
    "nested": false,
    "repeats": true
  },
  "results.properties.structures.structure_original.lattice_parameters": {
    "name": "lattice_parameters",
    "description": "\n        Lattice parameters of a cell.\n        ",
    "nested": false
  },
  "results.properties.structures.structure_original.wyckoff_sets": {
    "name": "wyckoff_sets",
    "description": "\n        Section for storing Wyckoff set information. Only available for\n        conventional cells that have undergone symmetry analysis.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.structures.structure_conventional": {
    "name": "structure_conventional",
    "description": "\n        Describes an atomistic structure.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.structures.structure_conventional.species": {
    "name": "species",
    "description": "Used to describe the species of the sites of this structure. Species can be pure chemical elements, or virtual-crystal atoms representing a statistical occupation of a\ngiven site by multiple chemical elements.",
    "nested": false,
    "repeats": true
  },
  "results.properties.structures.structure_conventional.lattice_parameters": {
    "name": "lattice_parameters",
    "description": "\n        Lattice parameters of a cell.\n        ",
    "nested": false
  },
  "results.properties.structures.structure_conventional.wyckoff_sets": {
    "name": "wyckoff_sets",
    "description": "\n        Section for storing Wyckoff set information. Only available for\n        conventional cells that have undergone symmetry analysis.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.structures.structure_primitive": {
    "name": "structure_primitive",
    "description": "\n        Describes an atomistic structure.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.structures.structure_primitive.species": {
    "name": "species",
    "description": "Used to describe the species of the sites of this structure. Species can be pure chemical elements, or virtual-crystal atoms representing a statistical occupation of a\ngiven site by multiple chemical elements.",
    "nested": false,
    "repeats": true
  },
  "results.properties.structures.structure_primitive.lattice_parameters": {
    "name": "lattice_parameters",
    "description": "\n        Lattice parameters of a cell.\n        ",
    "nested": false
  },
  "results.properties.structures.structure_primitive.wyckoff_sets": {
    "name": "wyckoff_sets",
    "description": "\n        Section for storing Wyckoff set information. Only available for\n        conventional cells that have undergone symmetry analysis.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.vibrational": {
    "name": "vibrational",
    "description": "\n        Vibrational properties.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.vibrational.band_structure_phonon": {
    "name": "band_structure_phonon",
    "description": "\n        This section stores information on a vibrational band structure\n        evaluation along one-dimensional pathways in the reciprocal space.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.vibrational.dos_phonon": {
    "name": "dos_phonon",
    "description": "\n        Contains the phonon density of states.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.vibrational.heat_capacity_constant_volume": {
    "name": "heat_capacity_constant_volume",
    "description": "\n        Contains the values of the specific (per mass) and isochoric (constant\n        volume) heat capacity at different temperatures.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.vibrational.energy_free_helmholtz": {
    "name": "energy_free_helmholtz",
    "description": "\n        Contains the values of the Helmholtz free energy per atom at constant\n        volume and at different temperatures.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.electronic": {
    "name": "electronic",
    "description": "\n        Electronic properties.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.electronic.band_gap": {
    "name": "band_gap",
    "nested": true,
    "repeats": true
  },
  "results.properties.electronic.band_gap.provenance": {
    "name": "provenance",
    "description": "\n    ",
    "nested": false,
    "repeats": true
  },
  "results.properties.electronic.dos_electronic": {
    "name": "dos_electronic",
    "description": "\n        Contains the total electronic density of states.\n\n        OLD VERSION: it will eventually be deprecated.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.electronic.dos_electronic.band_gap": {
    "name": "band_gap",
    "nested": true,
    "repeats": true
  },
  "results.properties.electronic.dos_electronic.band_gap.provenance": {
    "name": "provenance",
    "description": "\n        Contains semantically labelled provenance information.\n        To be stored under PropertySection.provenance or children.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.electronic.dos_electronic_new": {
    "name": "dos_electronic_new",
    "description": "\n        Contains the electronic Density of States (DOS). This section can be repeated to refer to\n        different methodologies (e.g., label = 'DFT', 'GW', 'TB', etc.), and it can be spin-polarized\n        or not. The sub-section data points to each (if present) spin channels.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.electronic.dos_electronic_new.data": {
    "name": "data",
    "description": "\n        Section containign the density of states data.\n\n        It includes the total DOS and the projected DOS values. We differentiate `species_projected` as the\n        projected DOS for same atomic species, `atom_projected` as the projected DOS for different\n        atoms in the cell, and `orbital_projected` as the projected DOS for the orbitals of each\n        atom.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.electronic.dos_electronic_new.data.band_gap": {
    "name": "band_gap",
    "nested": true,
    "repeats": true
  },
  "results.properties.electronic.dos_electronic_new.data.band_gap.provenance": {
    "name": "provenance",
    "description": "\n        Contains semantically labelled provenance information.\n        To be stored under PropertySection.provenance or children.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.electronic.band_structure_electronic": {
    "name": "band_structure_electronic",
    "description": "\n        This section stores information on a electonic band structure\n        evaluation along one-dimensional pathways in the reciprocal space.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.electronic.band_structure_electronic.band_gap": {
    "name": "band_gap",
    "nested": true,
    "repeats": true
  },
  "results.properties.electronic.band_structure_electronic.band_gap.provenance": {
    "name": "provenance",
    "description": "\n        Contains semantically labelled provenance information.\n        To be stored under PropertySection.provenance or children.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.electronic.greens_functions_electronic": {
    "name": "greens_functions_electronic",
    "description": "\n        Base class for Green's functions information.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.electronic.electric_field_gradient": {
    "name": "electric_field_gradient",
    "description": "\n        Base class for the electric field gradient information. This section is relevant\n        for NMR and describes the potential generated my the nuclei in the system.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.magnetic": {
    "name": "magnetic",
    "description": "\n        Magnetic properties.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.magnetic.magnetic_shielding": {
    "name": "magnetic_shielding",
    "description": "\n        Base class for the atomic magnetic shielding information.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.magnetic.spin_spin_coupling": {
    "name": "spin_spin_coupling",
    "description": "\n        Base class for the spin-spin coupling information.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.magnetic.magnetic_susceptibility": {
    "name": "magnetic_susceptibility",
    "description": "\n        Base class for the magnetic susceptibility information.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.optoelectronic": {
    "name": "optoelectronic",
    "description": "\n        Optoelectronic properties.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.optoelectronic.solar_cell": {
    "name": "solar_cell",
    "description": "\n        Properties of solar cells.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.catalytic": {
    "name": "catalytic",
    "description": "\n        Properties relating to catalysis.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.catalytic.reaction": {
    "name": "reaction",
    "description": "\n        A collection of specifications and properties of a full catalytic reaction.\n        This may include reaction conditions, results and mechanistic aspects of a reaction.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.catalytic.reaction.reactants": {
    "name": "reactants",
    "description": "\n        A reactant in a catalytic test reaction. A reactant\n        is identified by having a conversion.\n        ",
    "nested": true,
    "repeats": true
  },
  "results.properties.catalytic.reaction.products": {
    "name": "products",
    "description": "\n        A product of a catalytic reaction. A product here is usually identified by having\n        a selectivity, or a gas_concentration_out but no/zero gas_concentration_in.\n        ",
    "nested": true,
    "repeats": true
  },
  "results.properties.catalytic.reaction.rates": {
    "name": "rates",
    "description": "\n        Section bundling multiple representations of catalytic reaction rates.\n        ",
    "nested": true,
    "repeats": true
  },
  "results.properties.catalytic.reaction.reaction_conditions": {
    "name": "reaction_conditions",
    "description": "\n        Conditions under which a catalytic test reaction was performed.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.catalytic.reaction.reaction_mechanism": {
    "name": "reaction_mechanism",
    "description": "\n        Properties of single steps of a catalytic reaction mechanism.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.catalytic.catalyst": {
    "name": "catalyst",
    "description": "\n        Properties of a heterogeneous catalyst.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.mechanical": {
    "name": "mechanical",
    "description": "\n        Mechanical properties.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.mechanical.energy_volume_curve": {
    "name": "energy_volume_curve",
    "description": "\n        Energy volume curve.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.mechanical.bulk_modulus": {
    "name": "bulk_modulus",
    "description": "\n        Contains bulk modulus values calculated with different methodologies.\n        ",
    "nested": true,
    "repeats": true
  },
  "results.properties.mechanical.shear_modulus": {
    "name": "shear_modulus",
    "description": "\n        Contains shear modulus values calculated with different methodologies.\n        ",
    "nested": true,
    "repeats": true
  },
  "results.properties.thermodynamic": {
    "name": "thermodynamic",
    "description": "\n        Thermodynamic properties.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.thermodynamic.trajectory": {
    "name": "trajectory",
    "description": "\n        Thermodynamic properties reported for an ensemble evolving in time.\n        ",
    "nested": true,
    "repeats": true
  },
  "results.properties.thermodynamic.trajectory.provenance": {
    "name": "provenance",
    "description": "\n        Contains provenance information for properties derived from molecular\n        dynamics simulations.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.thermodynamic.trajectory.provenance.molecular_dynamics": {
    "name": "molecular_dynamics",
    "description": "\n        Methodology for molecular dynamics.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.thermodynamic.trajectory.temperature": {
    "name": "temperature",
    "description": "\n        Contains temperature values evaluated at different times.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.thermodynamic.trajectory.pressure": {
    "name": "pressure",
    "description": "\n        Contains pressure values evaluated at different times.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.thermodynamic.trajectory.volume": {
    "name": "volume",
    "description": "\n        Contains volume values evaluated at different times.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.thermodynamic.trajectory.energy_potential": {
    "name": "energy_potential",
    "description": "\n        Contains energy values evaluated at different times.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.spectroscopic": {
    "name": "spectroscopic",
    "description": "\n        Spectroscopic properties.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.properties.spectroscopic.spectra": {
    "name": "spectra",
    "description": "\n        Base class for Spectra calculation information as obtained from an experiment or a computation.\n        ",
    "nested": true,
    "repeats": true
  },
  "results.properties.spectroscopic.spectra.provenance": {
    "name": "provenance",
    "description": "\n        Contains provenance information (mainly the methodology section) for spectra properties\n        derived from an experiment or a calculation.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.spectroscopic.spectra.provenance.eels": {
    "name": "eels",
    "description": "\n        Base class for the EELS methodology.\n        ",
    "nested": false,
    "repeats": true
  },
  "results.properties.spectroscopic.spectra.provenance.electronic_structure": {
    "name": "electronic_structure",
    "description": "\n    ",
    "nested": false,
    "repeats": true
  },
  "results.properties.geometry_optimization": {
    "name": "geometry_optimization",
    "description": "\n        Geometry optimization results and settings.\n        ",
    "nested": false,
    "repeats": false
  },
  "results.eln": {
    "name": "eln",
    "nested": false,
    "repeats": false
  }
}