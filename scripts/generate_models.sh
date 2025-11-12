#!/bin/sh

set -e

working_dir="$(pwd)"
project_dir="$(dirname $(dirname $(realpath $0)))"

cd "$project_dir" || exit 1

convert_model() {
    if [ $# -lt 2 ]; then
        echo "Usage: convert_model <model> <output-basename>"
        exit 1
    fi

    model="$1"
    output="src/models/$2.d.ts"

    echo "Converting: $model -> $output"
    python -m nomad.cli dev api-model "$model" | \
        npx json2ts --additionalProperties false --output "$output"
}

if [ $# -eq 0 ]; then
    convert_model nomad.app.v1.models.graph.GraphRequest graphRequestModels
    convert_model nomad.app.v1.models.graph.GraphResponse graphResponseModels
    convert_model nomad.app.v1.models.groups.UserGroupQuery userGroupRequestModels
    convert_model nomad.app.v1.models.groups.UserGroupResponse userGroupResponseModels
    convert_model nomad.app.v1.models.groups.UserGroupEdit userGroupEditRequestModels
    convert_model nomad.app.v1.routers.entries.EntryEdit entryEditRequestModels
    convert_model nomad.app.v1.routers.entries.EntryEditResponse entryEditResponseModels
    convert_model nomad.app.v1.routers.auth.AppToken appTokenModels
    convert_model nomad.app.v1.routers.info.InfoModel infoModels
    convert_model nomad.config.models.config.Config configModels
elif [ $# -eq 2 ]; then
    convert_model "$1" "$2"
else
    echo "Usage: generate_models.sh [<model> <output-basename>]"
    exit 1
fi
