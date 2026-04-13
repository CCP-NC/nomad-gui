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
    $cm $nav.routers.auth.AppToken appTokenModels
    $cm $nav.routers.info.InfoModel infoModels
    $cm nomad.config.models.config.Config configModels
elif [ $# -eq 2 ]; then
    convert_model "$1" "$2"
else
    echo "Usage: generate_models.sh [<model> <output-basename>]"
    exit 1
fi
