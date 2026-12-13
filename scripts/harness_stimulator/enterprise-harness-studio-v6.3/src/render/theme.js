/* One palette for screen and draw.io export. */
window.Theme = {
  kinds: {
    service: {
      fill: '#EEF3FF',
      stroke: '#3D63DD',
      label: 'Harness service'
    },
    gateway: {
      fill: '#E6F6F4',
      stroke: '#0F8A7E',
      label: 'Gateway'
    },
    security: {
      fill: '#FDEEEE',
      stroke: '#C2413B',
      label: 'Security / control'
    },
    store: {
      fill: '#F3EEFC',
      stroke: '#7A4FC9',
      label: 'Registry / store'
    },
    platform: {
      fill: '#F1F3F6',
      stroke: '#5F6B7A',
      label: 'Platform'
    },
    interface: {
      fill: '#FFF6E5',
      stroke: '#C07A00',
      label: 'Interface'
    },
    external: {
      fill: '#F4F5F7',
      stroke: '#3F4A5A',
      label: 'Outside harness'
    },
    extension: {
      fill: '#EAF7EE',
      stroke: '#2E8B57',
      label: 'Extension point',
      dashed: true
    },
    'project-agent': {
      fill: '#2E8B57',
      stroke: '#1E6B42',
      label: 'Project workload',
      text: '#FFFFFF'
    },
    'project-system': {
      fill: '#FFFFFF',
      stroke: '#2E8B57',
      label: 'Project system',
      dashed: false
    },
  },
  steps: {
    tool: {
      fill: '#EEF3FF',
      stroke: '#3D63DD'
    },
    model: {
      fill: '#F3EEFC',
      stroke: '#7A4FC9'
    },
    rule: {
      fill: '#FFF6E5',
      stroke: '#C07A00'
    },
    human: {
      fill: '#FDEEEE',
      stroke: '#C2413B'
    },
    system: {
      fill: '#F1F3F6',
      stroke: '#5F6B7A'
    },
    call: {
      fill: '#E6F6F4',
      stroke: '#0F8A7E'
    },
    end: {
      fill: '#FFFFFF',
      stroke: '#3F4A5A'
    }
  },
  layers: {
    slate: {
      fill: '#F6F7F9',
      stroke: '#D3D9E2',
      ink: '#3F4A5A'
    },
    amber: {
      fill: '#FFF9EE',
      stroke: '#F0D9A8',
      ink: '#9A6200'
    },
    teal: {
      fill: '#F1FAF8',
      stroke: '#BFE3DD',
      ink: '#0F7A70'
    },
    blue: {
      fill: '#F3F6FF',
      stroke: '#C6D4FA',
      ink: '#2B50C8'
    },
    indigo: {
      fill: '#F5F4FF',
      stroke: '#D2CEF5',
      ink: '#4B44B8'
    },
    red: {
      fill: '#FFF6F5',
      stroke: '#F2CDCA',
      ink: '#B23A34'
    },
    green: {
      fill: '#F1FAF4',
      stroke: '#BFE3CD',
      ink: '#23774A'
    },
    violet: {
      fill: '#F8F4FE',
      stroke: '#DCCDF5',
      ink: '#6A41B5'
    }
  },
  edges: {
    request: {
      color: '#2B50C8',
      width: 1.7,
      dash: '',
      label: 'Request / response'
    },
    control: {
      color: '#C2413B',
      width: 1.3,
      dash: '5 3',
      label: 'Control / policy / approval'
    },
    data: {
      color: '#8A96A6',
      width: 1.2,
      dash: '',
      label: 'Data / state / evidence'
    },
    lifecycle: {
      color: '#7A4FC9',
      width: 1.3,
      dash: '2 3',
      label: 'Artifact lifecycle'
    },
    async: {
      color: '#C07A00',
      width: 1.5,
      dash: '7 4',
      label: 'Async event'
    },
    binding: {
      color: '#2E8B57',
      width: 1.6,
      dash: '5 4',
      label: 'Project binding'
    }
  },
  icons: {
    service: 'M4 7h16v10H4z M8 11h8',
    gateway: 'M3 12h18 M14 6l6 6-6 6',
    security: 'M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z',
    store: 'M5 6c0-2 14-2 14 0v12c0 2-14 2-14 0z M5 6c0 2 14 2 14 0',
    platform: 'M4 15h16v4H4z M7 15V9h10v6',
    interface: 'M8 6l-5 6 5 6 M16 6l5 6-5 6',
    external: 'M4 5h16v14H4z M4 9h16',
    'extension': 'M12 5v14 M5 12h14',
    'project-agent': 'M12 4a4 4 0 110 8 4 4 0 010-8z M5 20c1-4 4-6 7-6s6 2 7 6',
    'project-system': 'M5 6c0-2 14-2 14 0v12c0 2-14 2-14 0z M5 6c0 2 14 2 14 0'
  },
  outcome: {
    SUCCEEDED: '#2E8B57',
    NEEDS_HUMAN: '#C07A00',
    DENIED: '#C2413B',
    REROUTE: '#7A4FC9',
    FAILED: '#C2413B'
  },
};
