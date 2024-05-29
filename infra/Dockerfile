FROM gitlab-registry.mpcdf.mpg.de/nomad-lab/nomad-fair/dev_python:develop

COPY nomad.yaml .

COPY data/example_bundle.zip examples/
COPY data/upload-navigation.zip examples/

COPY run.sh .

CMD ["sh", "run.sh"]
