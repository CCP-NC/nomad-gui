import os.path
from nomad.client import parse, normalize_all


def test_exercise():
    path = os.path.join(
        os.path.dirname(__file__),
        '../data/demo-schema/exercises/exercise_1_resistance.archive.json',
    )
    archive = parse(path)[0]
    normalize_all(archive)
    assert archive.data is not None
    assert len(archive.data.figures) == 1
