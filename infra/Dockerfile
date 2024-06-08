FROM gitlab-registry.mpcdf.mpg.de/nomad-lab/nomad-fair:develop

COPY nomad.yaml .

RUN mkdir data
COPY data/example_bundle.zip data/
COPY data/upload-navigation.zip data/
