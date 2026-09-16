/* Created by scripts/generate_models.sh */
export const projectTransferOptions = {
  "properties": {
    "include_raw_files": {
      "default": true,
      "description": "If raw files should be included in the transferred bundle.",
      "title": "Include raw files",
      "type": "boolean"
    },
    "include_archive_files": {
      "default": true,
      "description": "If archive files (i.e. parsed entries data) should be included in the transferred bundle.",
      "title": "Include processed archives",
      "type": "boolean"
    },
    "include_datasets": {
      "default": true,
      "description": "If dataset references should be included in the transferred bundle.",
      "title": "Include dataset references",
      "type": "boolean"
    },
    "include_schemas": {
      "default": false,
      "description": "If schema snapshots should be included in the transferred bundle.",
      "title": "Include schemas",
      "type": "boolean"
    },
    "target_deployment_url": {
      "description": "If not provided, the transfer will target the central nomad deployment. The url must end with /api",
      "examples": [
        "https://nomad-lab.eu/prod/v1/api"
      ],
      "title": "Target Deployment Url",
      "type": "string"
    },
    "auth_token": {
      "description": "Token used to authenticate the upload transfer in the target deployment. You can use the /auth/token API endpoint in the target depoyment to retrieve the token. Provide the plain token, do not include the \"Bearer\"",
      "examples": [
        "eyJhbGciOiJSUzI1NiIsInR5cCI..."
      ],
      "title": "Auth Token",
      "type": "string"
    },
    "embargo_length": {
      "anyOf": [
        {
          "maximum": 36,
          "minimum": 0,
          "type": "integer"
        },
        {
          "type": "null"
        }
      ],
      "default": null,
      "description": "\n                If provided, updates the embargo length of the upload. The value should\n                be between 0 and 36 months. 0 means no embargo.",
      "title": "Embargo Length"
    }
  },
  "required": [
    "auth_token"
  ],
  "title": "UploadTransferRequest",
  "type": "object"
} as const
