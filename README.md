[![pipeline status](https://gitlab.mpcdf.mpg.de/nomad-lab/nomad-FAIR/badges/develop/pipeline.svg)](https://gitlab.mpcdf.mpg.de/nomad-lab/nomad-gui/commits/develop)
[![coverage report](https://gitlab.mpcdf.mpg.de/nomad-lab/nomad-gui/badges/develop/coverage.svg?job=tests&key_text=coverage&key_width=130)](https://gitlab.mpcdf.mpg.de/nomad-lab/nomad-gui/commits/develop)

# NOMAD GUI V2

## Getting Started

Before you begin, ensure you have the following software and access:

- **Node.js**: Ensure you have Node.js installed. We recommend using the LTS version.
- **npm**: You'll need a package manager for installing project dependencies.

1. Clone this repository to your local machine:

   ```sh
   git clone https://gitlab.mpcdf.mpg.de/nomad-lab/nomad-gui.git
   ```

2. Navigate to the project directory:

   ```sh
   cd nomad-gui
   ```

3. Install project dependencies:

   ```sh
   npm install
   ```

4. Run the development server

   ```sh
   npm run start
   ```

5. Run the storybook server

   ```sh
   npm run storybook
   ```

Read more documentation from the [storybook server](http://localhost:6006/?path=/docs/development--docs)
or the [dev server](http://localhost:3000/dev/docs)

## Development setup

### Backend

Install the GUI plugin from the `infra` folder by following the [`nomad-distro-dev`
instructions](https://github.com/FAIRmat-NFDI/nomad-distro-dev?tab=readme-ov-file#developing-nomad--plugins-locally).

### Frontend

You can serve a development build of the GUI with:

```sh
npm run start
```

The GUI depends on two static files that determine it's behaviour:

- `config.js`: This contains parts of `nomad.yaml` that will determine the GUI behavior.
- `metainfo.js`: This contains all of the metainfo definitions that are registered in a
  deployment. These are used in several ways when displaying and editing data. This file
  may eventually be removed as our API matures and can serve all of the necessary metainfo.

The variables `VITE_METAINFO_FILE_URL` and `VITE_CONFIG_FILE_URL` in the `.env` files
control the source for these two files. In your local development environment you can use
the file `.env.local` to choose a combination that is suitable for your work. Here are three examples of different sources that could be used:

1. `VITE_CONFIG_FILE='/config.js'`: Use file in the `public` folder of this repo.
2. `VITE_CONFIG_FILE=http://localhost:8000/nomad-oasis/gui/v2/config.js`: Use file served by a local backend
3. `VITE_CONFIG_FILE=https://nomad-lab.eu/prod/v1/develop/gui/v2/config.js`: Use file served by a remote backend (must have the GUI plugin installed).

The default setting is to use `config.js` from the `public` folder, and `metainfo.js` served by
the local backend. To run the local GUI against a remote backend, you would put the
following into `.env.local`:

```
VITE_METAINFO_FILE_URL='https://nomad-lab.eu/prod/v1/develop/gui/v2/metainfo.js'
VITE_CONFIG_FILE_URL='https://nomad-lab.eu/prod/v1/develop/gui/v2/config.js'
```

## Production setup

In production, a pre-built version of the GUI is served directly by the GUI API endpoint,
and `config.js` and `metainfo.js` are automatically generated and served.
