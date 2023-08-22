The _models_ define who NOMAD data is represented in the API. Therefore, the source of truth for the models are pydantic models that are part of the API implementation.

The pydantic models can be found in `nomad-fairdi/nomad/app/v1_2/models/models.py`.

Multiple artifacts are generated from these models:

- on import, for each model `Foo` a model `FooRequest` and a model `FooResponse` will be generated. Request and response models are highly interdependent and it safer to generate them instead of maintaining two implementations.
- the `npm run generate-models` command generates typescript models for all request and response pydantic models. To run the command, you need to have an active Python environment with nomad installed. The command generates json-schema from pydantic (using pydantic build-in functionality) and then generated typescript from the json-schema (using [json2ts](https://github.com/GregorBiswanger/json2ts)).Some of the json-schema generation is customized, see `schema_extra` functions in `nomad-fairdi/nomad/app/v1_2/models/util.py`

Special keys in the models. Depending on the model there might be special keys. These are keys that are not part of the NOMAD data. They are used to control and report certain API aspects. Here are some of the keys:

- `m_request` (request models) for additional request parameters like pagination, depends on the specific model
- `m_response` (response models) additional information like pagination, depends on the specific models
- `m_errors` (response models) for errors that occurred during API execution, e.g. missing data
- `m_is` (request and response models) used to create discrimination in unions
- `m_def` (request and response models) not really a special key as this exist in NOMAD data and refers to the definition of a section
- `m_children` (virtual) this is not really key. Only used to define wildcard keys. Will not be present in the generated models
