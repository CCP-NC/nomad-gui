#
# Copyright The NOMAD Authors.
#
# This file is part of NOMAD. See https://nomad-lab.eu for further info.
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#     http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.
#

import os.path
from nomad.client import parse, normalize_all


def test_exercise_empty():
    path = os.path.join(
        os.path.dirname(__file__),
        '../src/nomad_gui/example_uploads/ui_demonstration/exercises/exercise_1_resistance.archive.json',
    )
    archive = parse(path)[0]
    normalize_all(archive)
    assert archive.data is not None


def test_exercise_complete():
    path = os.path.join(
        os.path.dirname(__file__),
        '../src/nomad_gui/example_uploads/ui_demonstration/exercises/exercise_1_resistance_completed.archive.json',
    )
    archive = parse(path)[0]
    normalize_all(archive)
    assert archive.data is not None
    assert len(archive.data.figures) == 1
    assert archive.data.student_name is not None
    assert archive.data.student_id is not None
    assert archive.metadata.entry_name == 'Exercise 1: Resistance'
    assert len(archive.metadata.references) == 1
