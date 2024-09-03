from nomad.datamodel.data import Schema
from nomad.metainfo import (
    SchemaPackage,
    Quantity,
    Section,
    MSection,
    SubSection,
    Datetime,
)


m_package = SchemaPackage()


class Measurement(MSection):
    voltage = Quantity(type=float, unit='V', description='Voltage of the measurement.')
    current = Quantity(type=float, unit='A', description='Current of the measurement.')


class Exercise(Schema):
    student_name = Quantity(type=str, description='Name of the student.')
    student_id = Quantity(type=str, description='ID of the student.')
    exercise_date = Quantity(type=Datetime, description='Date of the exercise.')

    measurements = SubSection(
        sub_section=Measurement,
        repeats=True,
        description='Measurements of the experiment.',
    )

    notes = Quantity(type=str, description='Notes of the experiment.')

    m_def = Section(
        a_layout={
            'type': 'container',
            'children': [
                {
                    'type': 'markdown',
                    'content': (
                        '# Excersise 1: Pendumlum\n\n'
                        'In this basic experiment, you are going to ...\n\n'
                    ),
                },
                {
                    'type': 'card',
                    'xs': 4,
                    'title': 'About',
                    'children': [
                        {
                            'type': 'quantity',
                            'property': 'student_name',
                            'editable': True,
                        },
                        {
                            'type': 'quantity',
                            'property': 'student_id',
                            'editable': True,
                        },
                        {
                            'type': 'quantity',
                            'property': 'exercise_date',
                            'editable': True,
                        },
                    ],
                },
                {
                    'type': 'card',
                    'xs': 8,
                    'title': 'Measurements',
                    'children': [
                        {
                            'type': 'subSection',
                            'property': 'measurements',
                            'repeats': True,
                            'layout': {
                                'type': 'container',
                                'children': [
                                    {
                                        'xs': 6,
                                        'type': 'quantity',
                                        'property': 'voltage',
                                        'editable': True,
                                    },
                                    {
                                        'xs': 6,
                                        'type': 'quantity',
                                        'property': 'current',
                                        'editable': True,
                                    },
                                ],
                            },
                        }
                    ],
                },
            ],
        }
    )


m_package.__init_metainfo__()
