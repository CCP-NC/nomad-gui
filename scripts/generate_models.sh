#!/bin/sh

set -e

working_dir="$(pwd)"
project_dir="$(dirname $(dirname $(realpath $0)))"

cd "$project_dir" || exit 1

convert_model() {
    if [ $# -lt 2 ]; then
        echo "Usage: convert_model [--with-enum] <model> <output-basename>"
        exit 1
    fi

    api_opts=''
    if [ "$1" = '--with-enum' ] ; then
        api_opts='--add-ts-enum-names'
        shift
    fi

    model="$1"
    output="src/models/$2.d.ts"
    convert_opts='--additionalProperties false --enableConstEnums false'

    echo "Converting: $model -> $output"
    python -m nomad.cli dev api-model $api_opts "$model" | \
        npx json2ts $convert_opts --output "$output" \
            --bannerComment '/* eslint-disable */
            /* Created by scripts/generate_models.sh */'
}

generate_pat_scopes() {
    output="src/models/patScopesData.ts"

    echo "Generating: nomad.auth.scopes.Scope -> $output"
    python3 -c "
import ast
import json
from pathlib import Path

source_path = Path('$project_dir/../packages/nomad-FAIR/nomad/auth/scopes.py')
module = ast.parse(source_path.read_text())

scope_class = next(
    node for node in module.body
    if isinstance(node, ast.ClassDef) and node.name == 'Scope'
)

scopes = []
for statement in scope_class.body:
    if not isinstance(statement, ast.Assign):
        continue
    if len(statement.targets) != 1 or not isinstance(statement.targets[0], ast.Name):
        continue

    name = statement.targets[0].id
    if not name.isupper():
        continue

    value_node = statement.value
    if not (
        isinstance(value_node, ast.Tuple)
        and len(value_node.elts) == 2
        and all(isinstance(element, ast.Constant) and isinstance(element.value, str) for element in value_node.elts)
    ):
        continue

    value = value_node.elts[0].value
    description = value_node.elts[1].value

    if value.startswith('tokens:'):
        continue

    resource, action = value.split(':', maxsplit=1)
    scopes.append(
        {
            'name': name,
            'value': value,
            'resource': resource,
            'action': action,
            'description': description,
        }
    )

output = f\"\"\"/* Created by scripts/generate_models.sh */

export type PersonalAccessTokenScope = {{
  name: string
  value: string
  resource: string
  action: string
  description: string
}}

export const personalAccessTokenScopes = {json.dumps(scopes, indent=2)} satisfies PersonalAccessTokenScope[]
\"\"\"

print(output)
" > "$output"
}

generate_project_transfer_options() {
    output="src/models/projectTransferOptionsData.ts"

    echo "Generating: UploadTransferRequest -> $output"
    python -c "
import json
from nomad.app.v1.routers.uploads.models import UploadTransferRequest
print('/* Created by scripts/generate_models.sh */')
print('export const projectTransferOptions =', json.dumps(UploadTransferRequest.model_json_schema(), indent=2), 'as const')
" > "$output"
}

if [ $# -eq 0 ]; then
    cm='convert_model'
    nav='nomad.app.v1'
    
    $cm $nav.models.graph.GraphRequest graphRequestModels
    $cm $nav.models.graph.GraphResponse graphResponseModels
    $cm $nav.models.groups.UserGroupQuery userGroupRequestModels
    $cm $nav.models.groups.UserGroupResponse userGroupResponseModels
    $cm $nav.models.groups.UserGroupEdit userGroupEditRequestModels
    $cm $nav.routers.entries.EntryEdit entryEditRequestModels
    $cm $nav.routers.entries.EntryEditResponse entryEditResponseModels
    $cm $nav.routers.auth.PATQueryResponse patQueryResponseModels
    $cm $nav.routers.auth.PATCreationResponse patCreationResponseModels
    $cm $nav.routers.auth.PATCreateRequest patCreateRequestModels
    generate_pat_scopes
    generate_project_transfer_options
    $cm $nav.routers.info.InfoModel infoModels
    $cm nomad.config.models.config.Config configModels
    $cm $nav.routers.ownership_transfers.OwnershipTransferCreateRequest ownershipTransferCreateRequestModels
    $cm $nav.routers.ownership_transfers.OwnershipTransferRespondRequest ownershipTransferRespondRequestModels
    $cm $nav.routers.ownership_transfers.OwnershipTransferResource ownershipTransferResourceModels
    $cm $nav.routers.ownership_transfers.OwnershipTransferResponse ownershipTransferResponseModels
    $cm $nav.routers.ownership_transfers.OwnershipTransferActionResponse ownershipTransferActionResponseModels
elif [ $# -eq 2 ]; then
    convert_model "$1" "$2"
elif [ $# -eq 1 ] && [ "$1" = 'pat-scopes' ]; then
    generate_pat_scopes
elif [ $# -eq 1 ] && [ "$1" = 'project-transfer-options' ]; then
    generate_project_transfer_options
else
    echo "Usage: generate_models.sh [pat-scopes | project-transfer-options | <model> <output-basename>]"
    exit 1
fi
