from nomad.models import generate_query_model, generate_response_model, Root, Path
from nomad import models


def test_recursive_model():
    models.ref_prefix = "#/definitions"
    root_model = generate_query_model(Path)

    root_schema = root_model.schema()
    path_query_schema = root_schema["definitions"]["PathQuery"]
    assert (
        path_query_schema["additionalProperties"]["anyOf"][0]["$ref"]
        == f"{models.ref_prefix}/PathQuery"
    )

    root_model.parse_obj({"m_children": {"name": {"m_children": {}}}})


def test_query_model():
    models.ref_prefix = "#/definitions"
    root_model = generate_query_model(Root)
    root_schema = root_model.schema()

    defs = root_schema["definitions"]
    assert "UploadQuery" in defs
    assert [
        type["$ref"] for type in defs["UploadsQuery"]["additionalProperties"]["anyOf"]
    ] == [
        f"{models.ref_prefix}/UploadQuery",
        f"{models.ref_prefix}/QueryOptions",
    ]
    assert "required" not in defs["UploadsQuery"]

    root_model.parse_obj({"uploads": {"m_query": {"page": 1}, "*": {"upload_id": "*"}}})


def test_response_model():
    models.ref_prefix = "#/definitions"
    root_model = generate_response_model(Root)
    root_schema = root_model.schema()

    defs = root_schema["definitions"]
    assert "UploadResponse" in defs
    assert [
        type["$ref"]
        for type in defs["UploadsResponse"]["additionalProperties"]["anyOf"]
    ] == [
        f"{models.ref_prefix}/UploadResponse",
        f"{models.ref_prefix}/ResponseOptions",
    ]
    assert defs["UploadsResponse"]["required"] == ["m_response"]

    root_model.parse_obj(
        {
            "uploads": {
                "m_response": {"total": 1, "page": 1, "page_offset": 0},
                "1": {"upload_id": "1"},
            }
        }
    )
