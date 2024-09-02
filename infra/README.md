# Getting started

This directory contains Python code, NOMAD plugins, and other artifacts
to facilitate end-to-end testing. It also provides you with plugins, schemas,
data to run the GUI agains.

This is how you run NOMAD, upload some data, and start using the GUI with it:

1. Get a python environment with NOMAD installed. E.g. if you have your normal
   `nomad-fair` setup close by, you can do:

```sh
python3.11 -m venv .pyenv
pip install uv
source .pyenv/bin/activate
uv pip install --upgrade pip
uv pip install nomad-lab[parsing,infrastructure,dev] \
    --extra-index-url https://gitlab.mpcdf.mpg.de/api/v4/projects/2187/packages/pypi/simple \
    --pre
```

2. Install the demo plugins:

```sh
uv pip install -e .
```

3. Run NOMAD. Run from this directory it has the necessarey `nomad.yaml` file:

```sh
nomad admin run appworker
```

4. Upload some data. Again, mind the directory. Run from `infra`.

```sh
nomad client upload --upload-name demo-schema --ignore-path-prefix data/demo-schema
nomad client upload --upload-name entry-data --ignore-path-prefix  data/entry-data
nomad client upload --upload-name upload-navigation data/upload-navigation.zip
```

5. Run the gui with the right `.env.local`. This one is not part of git. By
   default `.env` is set to use the synthetic "fake" api. Overwrite with your
   `.env.local` to use the real api. This one has to be at the root of
   the project. Therefore, from the `infra` dir you could do:

```sh
echo "VITE_USE_MOCKED_API=false" > ../.env.local
```
