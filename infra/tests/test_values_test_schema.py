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

from nomad_gui.schema_packages.values_test_schema import Referenced


def test_schema():
    path = os.path.join(
        os.path.dirname(__file__),
        '../src/nomad_gui/example_uploads/ui_demonstration/entry-data.archive.yaml',
    )
    archive = parse(path)[0]
    normalize_all(archive)

    assert archive.data.quantity_types.float_quantity.m == 1.87
    assert archive.data.quantity_types.string_quantity == 'Hello World'
    assert archive.data.quantity_types.section_reference.m_def == Referenced.m_def
