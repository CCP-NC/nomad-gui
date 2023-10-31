export const responses = {
  '{"uploads":{"1":{"entries":{"1":{"mainfile_path":"*"}}}}}': {
    uploads: {
      1: {
        entries: {
          1: {
            mainfile_path: 'entry.archive.json',
          },
        },
      },
    },
  },
  '{"uploads":{"1":{"entries":{"1":{"archive":{"m_request":{"directive":"plain","depth":2}}}}}}}':
    {
      uploads: {
        1: {
          entries: {
            1: {
              archive: {
                material: {
                  name: 'gold',
                },
                data: {
                  definitions: {
                    test_name: 'test',
                  },
                  metadata: {
                    files: [{name: 'file_name'}],
                  },
                },
              },
            },
          },
        },
      },
    },
  '{"uploads":{"1":{"entries":{"1":{"archive":{"material":"*"}}}}}}': {
    uploads: {
      1: {
        entries: {
          1: {
            archive: {
              material: {
                name: 'gold',
              },
            },
          },
        },
      },
    },
  },
  '{"uploads":{"m_request":{"pagination":{},"query":{}},"*":{"upload_name":"*","upload_id":"*","process_status":"*","published":"*","upload_create_time":"*"}}}':
    {
      uploads: {
        m_response: {
          pagination: {
            page_size: 10,
            order_by: 'upload_create_time',
            order: 'asc',
            total: 9,
            next_page_after_value: 'PLv6cpavRemR5monZahkfQ',
          },
        },
        '2zaqXzxTRvKtNqklYBb_Yg': {
          upload_id: '2zaqXzxTRvKtNqklYBb_Yg',
          upload_name: 's',
          process_status: 'SUCCESS',
          upload_create_time: '2020-05-13T07:46:51.000Z',
        },
        _4SC77lpSiqddcO8RMrDKw: {
          upload_id: '_4SC77lpSiqddcO8RMrDKw',
          process_status: 'FAILED',
          upload_create_time: '2020-05-13T07:46:51.000Z',
        },
        TlDw2U0GQdy_BHz5rmikyQ: {
          upload_id: 'TlDw2U0GQdy_BHz5rmikyQ',
          process_status: 'PROCESS',
          upload_create_time: '2020-05-13T07:46:51.000Z',
        },
        PLv6cpavRemR5monZahkfQ: {
          upload_id: 'PLv6cpavRemR5monZahkfQ',
          process_status: 'READY',
          upload_create_time: '2020-05-13T07:46:51.000Z',
        },
        '0VWM34J_RpKJw8clRw0dYA': {
          upload_id: '0VWM34J_RpKJw8clRw0dYA',
          process_status: 'SUCCESS',
          upload_create_time: '2020-05-13T07:46:51.000Z',
        },
        T6LMhG4TQnKejcA2Qt0LIQ: {
          upload_id: 'T6LMhG4TQnKejcA2Qt0LIQ',
          process_status: 'READY',
          upload_create_time: '2020-05-13T07:46:51.000Z',
        },
        rDzhzl3fT1m5PKd1nKg9hg: {
          upload_id: 'rDzhzl3fT1m5PKd1nKg9hg',
          process_status: 'SUCCESS',
          upload_create_time: '2020-05-13T07:46:51.000Z',
        },
        'lwhYX-28TeqPRFYZh40RAw': {
          upload_id: 'lwhYX-28TeqPRFYZh40RAw',
          process_status: 'FAILED',
          upload_create_time: '2020-05-13T07:46:51.000Z',
        },
        'l344hwhYX-28TeqPRFYZh40RAw': {
          upload_id: 'lwhYX-28TeqPRFYZh40RAw',
          process_status: 'FAILED',
          upload_create_time: '2020-05-13T07:46:51.000Z',
        },
      },
    },
  '{"uploads":{"m_request":{"pagination":{"page":"1","page_size":"5"},"query":{}},"*":{"upload_name":"*","upload_id":"*","process_status":"*","published":"*","upload_create_time":"*"}}}':
    {
      uploads: {
        m_response: {
          pagination: {
            page_size: 5,
            order_by: 'upload_create_time',
            order: 'asc',
            page: 1,
            total: 9,
            next_page_after_value: 'lwhYX-28TeqPRFYZh40RAw',
          },
        },
        T6LMhG4TQnKejcA2Qt0LIQ: {
          upload_id: 'T6LMhG4TQnKejcA2Qt0LIQ',
          process_status: 'PROCESS',
        },
        'whYX-28TeqPRFYZh40RAw': {
          upload_id: 'lwhYX-28TeqPRFYZh40RAw',
          process_status: 'READY',
        },
        '0VWM34J_RpKJw8clRw0dYA': {
          upload_id: '0VWM34J_RpKJw8clRw0dYA',
          process_status: 'SUCCESS',
        },
        '-aMnKpCXRsOukBtbZL8z1A': {
          upload_id: '-aMnKpCXRsOukBtbZL8z1A',
          upload_name: 'new name',
          process_status: 'SUCCESS',
        },
      },
    },
  '{"uploads":{"m_request":{"pagination":{"page":"2","page_size":"5"},"query":{}},"*":{"upload_name":"*","upload_id":"*","process_status":"*","published":"*","upload_create_time":"*"}}}':
    {
      uploads: {
        m_response: {
          pagination: {
            page_size: 5,
            order_by: 'upload_create_time',
            order: 'asc',
            page: 2,
            total: 9,
            next_page_after_value: 'PLv6cpavRemR5monZahkfQ',
          },
        },
        _4SC77lpSiqddcO8RMrDKw: {
          upload_id: '_4SC77lpSiqddcO8RMrDKw',
          process_status: 'FAILED',
        },
        rDzhzl3fT1m5PKd1nKg9hg: {
          upload_id: 'rDzhzl3fT1m5PKd1nKg9hg',
          process_status: 'SUCCESS',
        },
        TlDw2U0GQdy_BHz5rmikyQ: {
          upload_id: 'TlDw2U0GQdy_BHz5rmikyQ',
          process_status: 'READY',
        },
        PLv6cpavRemR5monZahkfQ: {
          upload_id: 'PLv6cpavRemR5monZahkfQ',
          process_status: 'PROCESS',
        },
      },
    },
}
