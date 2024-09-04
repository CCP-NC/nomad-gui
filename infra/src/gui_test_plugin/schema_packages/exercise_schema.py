import plotly.express as px

from nomad.datamodel.metainfo.plot import PlotSection, PlotlyFigure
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


class Exercise(Schema, PlotSection):
    student_name = Quantity(type=str, description='Name of the student.')
    student_id = Quantity(type=str, description='ID of the student.')
    exercise_date = Quantity(type=Datetime, description='Date of the exercise.')

    measurements = SubSection(
        sub_section=Measurement,
        repeats=True,
        description='Measurements of the experiment.',
    )

    notes = Quantity(type=str, description='Notes of the experiment.')

    def normalize(self, archive, logger):
        super().normalize(archive, logger)

        if len(self.measurements) == 0:
            self.measurements.append(Measurement())

        measurements = [
            (m.voltage.magnitude, m.current.magnitude)
            for m in self.measurements
            if m.voltage is not None and m.current is not None
        ]

        if len(measurements) == 0:
            return

        plot = px.line(
            x=[m[0] for m in measurements],
            y=[m[1] for m in measurements],
            labels={'x': 'Voltage (V)', 'y': 'Current (A)'},
            title='Voltage over Current',
        )
        self.figures.append(
            PlotlyFigure(label='Voltage over Current', figure=plot.to_plotly_json())
        )

    m_def = Section(
        a_layout={
            'type': 'container',
            'children': [
                {
                    'type': 'markdown',
                    'content': (
                        '## Introduction\n\n'
                        'In this basic experiment, you are going to ...\n\n'
                    ),
                },
                {
                    'type': 'card',
                    'md': 4,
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
                    'md': 8,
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
                                        'sm': 6,
                                        'type': 'quantity',
                                        'property': 'voltage',
                                        'editable': True,
                                    },
                                    {
                                        'sm': 6,
                                        'type': 'quantity',
                                        'property': 'current',
                                        'editable': True,
                                    },
                                ],
                            },
                        }
                    ],
                },
                {
                    'type': 'markdown',
                    'content': ('## Analysis\n\n'),
                },
                {
                    'type': 'richText',
                    'property': 'notes',
                },
                {
                    'type': 'plot',
                    'property': 'figures',
                },
            ],
        }
    )


m_package.__init_metainfo__()
