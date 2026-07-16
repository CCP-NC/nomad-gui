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

from nomad.config.models.plugins import SchemaPackageEntryPoint


class DemoSchemaPackageEntryPoint(SchemaPackageEntryPoint):
    def load(self):
        from .demo_schema import m_package

        return m_package


demo_schema = DemoSchemaPackageEntryPoint(
    name='Demo Schema',
    description='Just a small demo schema for the new GUI.',
)


class ValuesTestSchemaPackageEntryPoint(SchemaPackageEntryPoint):
    def load(self):
        from .values_test_schema import m_package

        return m_package


values_test_schema = ValuesTestSchemaPackageEntryPoint(
    name='Values test schema',
    description='A schema that is used for the GUI e2e tests related to quantity values.',
)


class ExerciseSchemaPackageEntryPoint(SchemaPackageEntryPoint):
    def load(self):
        from .exercise_schema import m_package

        return m_package


exercise_schema = ExerciseSchemaPackageEntryPoint(
    name='Exercise Schema',
    description='A schema for the exercise data.',
)
