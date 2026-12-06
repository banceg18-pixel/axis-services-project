// GENERATED from reference/framer-code/extracted/*.pretty.mjs (variant tables of the Framer components,
// see docs/audit/composants.md). Keys of `v` are Framer variant ids, "<id>-hover" / "<id>-pressed" are gesture variants.
// `t` maps an element class to its MotionConfig transition (index into TRANSITIONS).
export type Vals = Record<string, string | number>;
export type Transition = { type: "spring" | "tween"; bounce?: number; duration: number; delay?: number; ease?: number[] };
export type Part = { cls: string; def: Vals; v: Record<string, Vals> };
export type Spec = {
  scope: string; root: string; def: string; classes: Record<string, string>; names: Record<string, string>;
  gestures: Record<string, { hover?: boolean; pressed?: boolean }>; t: Record<string, number>; parts: Part[];
};
export const TRANSITIONS: Transition[] = [{"delay":0,"duration":0.25,"ease":[0.44,0,0.56,1],"type":"tween"},{"bounce":0.1,"delay":0,"duration":0.6,"type":"spring"},{"bounce":0.15,"delay":0,"duration":0.55,"type":"spring"},{"delay":0,"duration":0.45,"ease":[0.65,0,0.35,1],"type":"tween"},{"bounce":0.12,"delay":0,"duration":0.45,"type":"spring"},{"bounce":0.15,"delay":0,"duration":0.4,"type":"spring"},{"delay":0,"duration":0.2,"ease":[0.44,0,0.56,1],"type":"tween"},{"bounce":0.15,"delay":0,"duration":0.35,"type":"spring"},{"bounce":0.12,"delay":0,"duration":0.5,"type":"spring"},{"bounce":0.2,"delay":0,"duration":0.4,"type":"spring"},{"bounce":0.15,"delay":0,"duration":0.6,"type":"spring"},{"bounce":0.18,"delay":0,"duration":0.6,"type":"spring"},{"bounce":0.2,"delay":0,"duration":0.7,"type":"spring"},{"bounce":0.2,"delay":0.03,"duration":0.7,"type":"spring"},{"bounce":0.2,"delay":0.06,"duration":0.7,"type":"spring"},{"bounce":0.2,"delay":0.09,"duration":0.7,"type":"spring"},{"bounce":0.2,"delay":0.12,"duration":0.7,"type":"spring"},{"bounce":0.2,"delay":0.15,"duration":0.7,"type":"spring"},{"bounce":0.2,"delay":0.18,"duration":0.7,"type":"spring"},{"bounce":0.2,"delay":0.21,"duration":0.7,"type":"spring"},{"bounce":0.2,"delay":0.24,"duration":0.7,"type":"spring"},{"bounce":0.2,"delay":0.27,"duration":0.7,"type":"spring"},{"bounce":0.2,"delay":0,"duration":0.3,"type":"spring"}];
const RAW = {
 "Button": {
  "scope": "framer-lZ4aA",
  "root": "framer-c8qtya",
  "def": "I8we9Wvjz",
  "classes": {
   "I8we9Wvjz": "framer-v-c8qtya",
   "IwmHBpDMT": "framer-v-12322rz",
   "kkiECfoMa": "framer-v-bdiqri",
   "LM0Hj0XCP": "framer-v-1xauqhr",
   "qqUtLumi7": "framer-v-wblipg",
   "T_AE1QTao": "framer-v-1m6eqcf"
  },
  "names": {},
  "gestures": {
   "I8we9Wvjz": {
    "hover": true,
    "pressed": true
   },
   "IwmHBpDMT": {
    "hover": true,
    "pressed": true
   },
   "kkiECfoMa": {
    "hover": true,
    "pressed": true
   },
   "LM0Hj0XCP": {
    "hover": true,
    "pressed": true
   },
   "qqUtLumi7": {
    "hover": true,
    "pressed": true
   },
   "T_AE1QTao": {
    "hover": true,
    "pressed": true
   }
  },
  "t": {
   "framer-c8qtya": 0,
   "framer-5tjj6i": 1,
   "framer-1tipcxl": 2,
   "framer-5x41rz": 2,
   "framer-1o6xf3y": 2,
   "framer-1cehzi1": 3,
   "framer-1bzaheb": 3,
   "framer-1ybhzmg": 3
  },
  "parts": [
   {
    "cls": "framer-c8qtya",
    "def": {
     "backgroundColor": "var(--token-466e4a58-6ec1-449a-bca9-bc6fd3683eeb)",
     "opacity": 1
    },
    "v": {
     "IwmHBpDMT-hover": {
      "backgroundColor": "var(--token-3e5e4f46-604f-47d9-b943-35de2c6526b5)",
      "opacity": 1
     },
     "IwmHBpDMT-pressed": {
      "backgroundColor": "var(--token-3e5e4f46-604f-47d9-b943-35de2c6526b5)",
      "opacity": 0.9
     },
     "kkiECfoMa-hover": {
      "backgroundColor": "var(--token-8d18d206-b1b5-4bb3-92f6-ca44899aa2ef)",
      "opacity": 1
     },
     "kkiECfoMa-pressed": {
      "backgroundColor": "var(--token-8d18d206-b1b5-4bb3-92f6-ca44899aa2ef)",
      "opacity": 0.9
     },
     "LM0Hj0XCP-hover": {
      "opacity": 1
     },
     "LM0Hj0XCP-pressed": {
      "opacity": 1
     },
     "qqUtLumi7-hover": {
      "backgroundColor": "var(--token-7375a4fa-b705-412a-a3a1-96c5be517e9d)"
     },
     "qqUtLumi7-pressed": {
      "backgroundColor": "var(--token-7375a4fa-b705-412a-a3a1-96c5be517e9d)",
      "opacity": 0.9
     },
     "T_AE1QTao-hover": {
      "backgroundColor": "var(--token-3e5e4f46-604f-47d9-b943-35de2c6526b5)",
      "opacity": 1
     },
     "T_AE1QTao-pressed": {
      "backgroundColor": "var(--token-3e5e4f46-604f-47d9-b943-35de2c6526b5)",
      "opacity": 0.9
     },
     "IwmHBpDMT": {
      "backgroundColor": "var(--token-508d8289-25ef-4942-8ace-93b0f73882a7)"
     },
     "kkiECfoMa": {
      "backgroundColor": "var(--token-e74bb192-828a-4c9f-acc8-19214660ae49)"
     },
     "qqUtLumi7": {
      "backgroundColor": "var(--token-3e5e4f46-604f-47d9-b943-35de2c6526b5)"
     },
     "T_AE1QTao": {
      "backgroundColor": "var(--token-508d8289-25ef-4942-8ace-93b0f73882a7)"
     }
    }
   },
   {
    "cls": "framer-5tjj6i",
    "def": {
     "scale": 0
    },
    "v": {
     "I8we9Wvjz-hover": {
      "scale": 1.04
     },
     "I8we9Wvjz-pressed": {
      "scale": 1.04
     },
     "LM0Hj0XCP-hover": {
      "scale": 1.04
     },
     "LM0Hj0XCP-pressed": {
      "scale": 1.04
     }
    }
   },
   {
    "cls": "framer-5x41rz",
    "def": {
     "--extracted-r6o4lv": "var(--token-ad88ec39-610d-4049-b505-52d900326a21)"
    },
    "v": {
     "IwmHBpDMT": {
      "--extracted-r6o4lv": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     },
     "kkiECfoMa": {
      "--extracted-r6o4lv": "var(--token-fe071916-0f2a-4756-9664-46195872684d)"
     },
     "qqUtLumi7": {
      "--extracted-r6o4lv": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     },
     "T_AE1QTao": {
      "--extracted-r6o4lv": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     }
    }
   },
   {
    "cls": "framer-1o6xf3y",
    "def": {
     "--extracted-r6o4lv": "var(--token-ad88ec39-610d-4049-b505-52d900326a21)"
    },
    "v": {
     "IwmHBpDMT": {
      "--extracted-r6o4lv": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     },
     "kkiECfoMa": {
      "--extracted-r6o4lv": "var(--token-fe071916-0f2a-4756-9664-46195872684d)"
     },
     "qqUtLumi7": {
      "--extracted-r6o4lv": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     },
     "T_AE1QTao": {
      "--extracted-r6o4lv": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     }
    }
   },
   {
    "cls": "framer-1bzaheb",
    "def": {
     "--21h8s6": "var(--token-ad88ec39-610d-4049-b505-52d900326a21)"
    },
    "v": {
     "IwmHBpDMT": {
      "--21h8s6": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     },
     "kkiECfoMa": {
      "--21h8s6": "var(--token-fe071916-0f2a-4756-9664-46195872684d)"
     },
     "qqUtLumi7": {
      "--21h8s6": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     },
     "T_AE1QTao": {
      "--21h8s6": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     }
    }
   },
   {
    "cls": "framer-1ybhzmg",
    "def": {
     "--21h8s6": "var(--token-ad88ec39-610d-4049-b505-52d900326a21)"
    },
    "v": {
     "IwmHBpDMT": {
      "--21h8s6": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     },
     "kkiECfoMa": {
      "--21h8s6": "var(--token-fe071916-0f2a-4756-9664-46195872684d)"
     },
     "qqUtLumi7": {
      "--21h8s6": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     },
     "T_AE1QTao": {
      "--21h8s6": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     }
    }
   }
  ]
 },
 "NavLink": {
  "scope": "framer-QIEkd",
  "root": "framer-12w4g7f",
  "def": "i994zuHZo",
  "classes": {
   "D7ocJFoXt": "framer-v-1dl2cin",
   "i994zuHZo": "framer-v-12w4g7f",
   "KZcq0akbB": "framer-v-sdtsa0",
   "OGTiH6noZ": "framer-v-o2l170",
   "Y4BpxcbWM": "framer-v-sy139q"
  },
  "names": {
   "D7ocJFoXt": "Footer Small",
   "OGTiH6noZ": "Variant 5",
   "Y4BpxcbWM": "Active",
   "i994zuHZo": "Default",
   "KZcq0akbB": "Footer"
  },
  "gestures": {
   "D7ocJFoXt": {
    "hover": true
   },
   "i994zuHZo": {
    "hover": true
   },
   "KZcq0akbB": {
    "hover": true
   }
  },
  "t": {
   "framer-12w4g7f": 4,
   "framer-1lk3rtb": 2,
   "framer-1e264dp": 2,
   "framer-9zghd": 2,
   "framer-1mglmte": 4
  },
  "parts": [
   {
    "cls": "framer-12w4g7f",
    "def": {
     "backgroundColor": "var(--token-508d8289-25ef-4942-8ace-93b0f73882a7, rgb(255, 255, 255))",
     "borderBottomLeftRadius": 100,
     "borderBottomRightRadius": 100,
     "borderTopLeftRadius": 100,
     "borderTopRightRadius": 100
    },
    "v": {
     "i994zuHZo-hover": {
      "backgroundColor": "var(--token-3e5e4f46-604f-47d9-b943-35de2c6526b5)"
     },
     "D7ocJFoXt": {
      "backgroundColor": "rgba(0, 0, 0, 0)",
      "borderBottomLeftRadius": 0,
      "borderBottomRightRadius": 0,
      "borderTopLeftRadius": 0,
      "borderTopRightRadius": 0
     },
     "KZcq0akbB": {
      "backgroundColor": "rgba(0, 0, 0, 0)",
      "borderBottomLeftRadius": 0,
      "borderBottomRightRadius": 0,
      "borderTopLeftRadius": 0,
      "borderTopRightRadius": 0
     },
     "Y4BpxcbWM": {
      "backgroundColor": "var(--token-3e5e4f46-604f-47d9-b943-35de2c6526b5)"
     }
    }
   },
   {
    "cls": "framer-1e264dp",
    "def": {},
    "v": {
     "D7ocJFoXt-hover": {
      "--extracted-r6o4lv": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     },
     "KZcq0akbB-hover": {
      "--extracted-r6o4lv": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     },
     "D7ocJFoXt": {
      "--extracted-r6o4lv": "var(--token-c7ef41f1-c7e2-4a37-bfcb-9740cdd2a18c)"
     },
     "KZcq0akbB": {
      "--extracted-r6o4lv": "var(--token-c7ef41f1-c7e2-4a37-bfcb-9740cdd2a18c)"
     }
    }
   },
   {
    "cls": "framer-9zghd",
    "def": {},
    "v": {
     "D7ocJFoXt-hover": {
      "--extracted-r6o4lv": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     },
     "KZcq0akbB-hover": {
      "--extracted-r6o4lv": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     },
     "D7ocJFoXt": {
      "--extracted-r6o4lv": "var(--token-c7ef41f1-c7e2-4a37-bfcb-9740cdd2a18c)"
     },
     "KZcq0akbB": {
      "--extracted-r6o4lv": "var(--token-c7ef41f1-c7e2-4a37-bfcb-9740cdd2a18c)"
     }
    }
   },
   {
    "cls": "framer-1mglmte",
    "def": {
     "--21h8s6": "var(--token-c7ef41f1-c7e2-4a37-bfcb-9740cdd2a18c)",
     "--pgex8v": 2.5,
     "rotate": 0
    },
    "v": {
     "i994zuHZo-hover": {
      "--21h8s6": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)",
      "rotate": 180
     },
     "KZcq0akbB-hover": {
      "--21h8s6": "var(--token-c7ef41f1-c7e2-4a37-bfcb-9740cdd2a18c)"
     },
     "D7ocJFoXt": {
      "--21h8s6": "var(--token-d3b2eb0a-828d-4d53-bafa-97f01011ac9d)",
      "--pgex8v": 2,
      "rotate": 0
     },
     "KZcq0akbB": {
      "--21h8s6": "var(--token-d3b2eb0a-828d-4d53-bafa-97f01011ac9d)",
      "--pgex8v": 2,
      "rotate": 0
     },
     "OGTiH6noZ": {
      "rotate": 0
     },
     "Y4BpxcbWM": {
      "--21h8s6": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)",
      "rotate": 180
     }
    }
   }
  ]
 },
 "SubmitButton": {
  "scope": "framer-6jaDo",
  "root": "framer-1h7e1w3",
  "def": "fYNhL2S04",
  "classes": {
   "fYNhL2S04": "framer-v-1h7e1w3",
   "IuSap42AB": "framer-v-cu1ync",
   "kKKhImCCC": "framer-v-kf6y95"
  },
  "names": {
   "fYNhL2S04": "Default",
   "kKKhImCCC": "Pending",
   "IuSap42AB": "Success"
  },
  "gestures": {
   "fYNhL2S04": {
    "hover": true
   }
  },
  "t": {
   "framer-1h7e1w3": 5,
   "framer-1iefan7": 2,
   "framer-js14pk": 2,
   "framer-15stpq3": 2,
   "framer-1axprpj": 3,
   "framer-2sw7zg": 3,
   "framer-1747bdj": 3
  },
  "parts": [
   {
    "cls": "framer-1h7e1w3",
    "def": {
     "backgroundColor": "var(--token-466e4a58-6ec1-449a-bca9-bc6fd3683eeb)",
     "opacity": 1
    },
    "v": {
     "fYNhL2S04-hover": {
      "backgroundColor": "var(--token-5a5dcd74-1b26-4017-9e13-3e84b8dae42d)",
      "opacity": 1
     },
     "IuSap42AB": {
      "backgroundColor": "var(--token-60b8ca88-0c47-40e2-812f-695d3a683809)",
      "opacity": 1
     },
     "kKKhImCCC": {
      "opacity": 0.7
     }
    }
   }
  ]
 },
 "FilterPill": {
  "scope": "framer-B2mW5",
  "root": "framer-8rbrb3",
  "def": "tRLYPjmek",
  "classes": {
   "qvqUnl01K": "framer-v-1xevzsr",
   "tRLYPjmek": "framer-v-8rbrb3",
   "vATbIM60T": "framer-v-z3obfd"
  },
  "names": {
   "vATbIM60T": "Active",
   "tRLYPjmek": "Default",
   "qvqUnl01K": "Light"
  },
  "gestures": {
   "qvqUnl01K": {
    "hover": true
   },
   "tRLYPjmek": {
    "hover": true
   }
  },
  "t": {
   "framer-8rbrb3": 6,
   "framer-8s00oa": 2,
   "framer-e6de2k": 2,
   "framer-yrx0cx": 2
  },
  "parts": [
   {
    "cls": "framer-8rbrb3",
    "def": {
     "backgroundColor": "var(--token-dc5d3ffd-db03-41bd-8265-f8668ab12f72)"
    },
    "v": {
     "qvqUnl01K-hover": {
      "backgroundColor": "var(--token-3e5e4f46-604f-47d9-b943-35de2c6526b5)"
     },
     "tRLYPjmek-hover": {
      "backgroundColor": "var(--token-3e5e4f46-604f-47d9-b943-35de2c6526b5)"
     },
     "qvqUnl01K": {
      "backgroundColor": "var(--token-508d8289-25ef-4942-8ace-93b0f73882a7)"
     },
     "vATbIM60T": {
      "backgroundColor": "var(--token-466e4a58-6ec1-449a-bca9-bc6fd3683eeb)"
     }
    }
   },
   {
    "cls": "framer-e6de2k",
    "def": {},
    "v": {
     "vATbIM60T": {
      "--extracted-r6o4lv": "var(--token-ad88ec39-610d-4049-b505-52d900326a21)"
     }
    }
   }
  ]
 },
 "MockButton": {
  "scope": "framer-XIbb6",
  "root": "framer-rydelr",
  "def": "EOwVil6Jb",
  "classes": {
   "EOwVil6Jb": "framer-v-rydelr",
   "UdoPcam49": "framer-v-1luxcmh"
  },
  "names": {
   "EOwVil6Jb": "Default",
   "UdoPcam49": "Done"
  },
  "gestures": {
   "EOwVil6Jb": {
    "pressed": true
   }
  },
  "t": {
   "framer-rydelr": 7,
   "framer-bipstn": 7,
   "framer-16tb7iv": 7,
   "framer-15ugr9e": 7,
   "framer-10hjxkl": 7
  },
  "parts": [
   {
    "cls": "framer-rydelr",
    "def": {},
    "v": {
     "EOwVil6Jb-pressed": {
      "opacity": 0.82
     },
     "UdoPcam49": {
      "backgroundColor": "var(--token-60b8ca88-0c47-40e2-812f-695d3a683809)"
     }
    }
   }
  ]
 },
 "FAQItem": {
  "scope": "framer-D7oQa",
  "root": "framer-mact91",
  "def": "ggySKBPCC",
  "classes": {
   "ggySKBPCC": "framer-v-mact91",
   "mFs_prdD_": "framer-v-y0i40k"
  },
  "names": {
   "mFs_prdD_": "Closed",
   "ggySKBPCC": "Open"
  },
  "gestures": {
   "mFs_prdD_": {
    "hover": true
   }
  },
  "t": {
   "framer-mact91": 8,
   "framer-ayv3wj": 8,
   "framer-16sxfsn": 8,
   "framer-8ayg8n": 8,
   "framer-18qa218": 8,
   "framer-te1fu1": 8,
   "framer-12n952p": 8
  },
  "parts": [
   {
    "cls": "framer-mact91",
    "def": {
     "--border-color": "var(--token-3f00d7d1-ee6e-4c28-a9e3-8784632eb66b)",
     "backgroundColor": "var(--token-508d8289-25ef-4942-8ace-93b0f73882a7)",
     "boxShadow": "0px 16px 32px -22px rgba(20, 20, 20, 0.25)"
    },
    "v": {
     "mFs_prdD_-hover": {
      "backgroundColor": "var(--token-3e5e4f46-604f-47d9-b943-35de2c6526b5)"
     },
     "mFs_prdD_": {
      "--border-color": "var(--token-bdcd5add-4d55-4d64-bedd-a5b4a92cf17a)",
      "backgroundColor": "var(--token-dc5d3ffd-db03-41bd-8265-f8668ab12f72)",
      "boxShadow": "none"
     }
    }
   },
   {
    "cls": "framer-8ayg8n",
    "def": {
     "backgroundColor": "var(--token-466e4a58-6ec1-449a-bca9-bc6fd3683eeb)",
     "rotate": 45
    },
    "v": {
     "mFs_prdD_": {
      "backgroundColor": "var(--token-508d8289-25ef-4942-8ace-93b0f73882a7)",
      "rotate": 0
     }
    }
   },
   {
    "cls": "framer-18qa218",
    "def": {
     "--21h8s6": "var(--token-ad88ec39-610d-4049-b505-52d900326a21)"
    },
    "v": {
     "mFs_prdD_": {
      "--21h8s6": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     }
    }
   },
   {
    "cls": "framer-te1fu1",
    "def": {
     "opacity": 1
    },
    "v": {
     "mFs_prdD_": {
      "opacity": 0
     }
    }
   }
  ]
 },
 "SaroCard": {
  "scope": "framer-dVspo",
  "root": "framer-xr6282",
  "def": "UQl769PHf",
  "classes": {
   "gDQZgwJws": "framer-v-1lkdzn1",
   "UQl769PHf": "framer-v-xr6282"
  },
  "names": {
   "UQl769PHf": "Active",
   "gDQZgwJws": "Frozen"
  },
  "gestures": {},
  "t": {
   "framer-xr6282": 9,
   "framer-1fkfovc": 9,
   "framer-r4649t": 9,
   "framer-1hyjn5d": 9,
   "framer-5u6fow": 9,
   "framer-1vjx5hm": 9,
   "framer-1njcz3s": 9,
   "framer-56zb69": 9,
   "framer-1myg7j2": 9,
   "framer-1jazgrm": 9,
   "framer-1fqbjbi": 9
  },
  "parts": []
 },
 "FeatureNav": {
  "scope": "framer-1BIzM",
  "root": "framer-5xi2uj",
  "def": "TLrEKuWX5",
  "classes": {
   "G62zYmhqV": "framer-v-18cs8kb",
   "iPSCIzLOg": "framer-v-z4zoc2",
   "muc8B63yx": "framer-v-h26s4z",
   "TLrEKuWX5": "framer-v-5xi2uj",
   "u_XTxQwio": "framer-v-jzyti3"
  },
  "names": {
   "TLrEKuWX5": "Analytics",
   "u_XTxQwio": "Accounts",
   "iPSCIzLOg": "Cards",
   "muc8B63yx": "Budgeting",
   "G62zYmhqV": "FX"
  },
  "gestures": {},
  "t": {
   "framer-5xi2uj": 2,
   "framer-1wingub": 2,
   "framer-9rqpj": 2,
   "framer-tbn0v1": 2,
   "framer-1chdfn4": 2,
   "framer-1xptn0i": 2,
   "framer-161i63a": 2,
   "framer-sd3ddf": 2,
   "framer-f27jqd": 2,
   "framer-iio2uf": 2,
   "framer-ku022v": 2,
   "framer-3svfcn": 2,
   "framer-rrea0y": 2
  },
  "parts": [
   {
    "cls": "framer-1chdfn4",
    "def": {
     "--extracted-r6o4lv": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
    },
    "v": {
     "G62zYmhqV": {
      "--extracted-r6o4lv": "var(--token-d3b2eb0a-828d-4d53-bafa-97f01011ac9d)"
     },
     "iPSCIzLOg": {
      "--extracted-r6o4lv": "var(--token-d3b2eb0a-828d-4d53-bafa-97f01011ac9d)"
     },
     "muc8B63yx": {
      "--extracted-r6o4lv": "var(--token-d3b2eb0a-828d-4d53-bafa-97f01011ac9d)"
     },
     "u_XTxQwio": {
      "--extracted-r6o4lv": "var(--token-d3b2eb0a-828d-4d53-bafa-97f01011ac9d)"
     }
    }
   },
   {
    "cls": "framer-161i63a",
    "def": {
     "--extracted-r6o4lv": "var(--token-d3b2eb0a-828d-4d53-bafa-97f01011ac9d)"
    },
    "v": {
     "u_XTxQwio": {
      "--extracted-r6o4lv": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     }
    }
   },
   {
    "cls": "framer-f27jqd",
    "def": {
     "--extracted-r6o4lv": "var(--token-d3b2eb0a-828d-4d53-bafa-97f01011ac9d)"
    },
    "v": {
     "iPSCIzLOg": {
      "--extracted-r6o4lv": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     }
    }
   },
   {
    "cls": "framer-ku022v",
    "def": {
     "--extracted-r6o4lv": "var(--token-d3b2eb0a-828d-4d53-bafa-97f01011ac9d)"
    },
    "v": {
     "muc8B63yx": {
      "--extracted-r6o4lv": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     }
    }
   },
   {
    "cls": "framer-rrea0y",
    "def": {
     "--extracted-r6o4lv": "var(--token-d3b2eb0a-828d-4d53-bafa-97f01011ac9d)"
    },
    "v": {
     "G62zYmhqV": {
      "--extracted-r6o4lv": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     }
    }
   }
  ]
 },
 "PhoneCard": {
  "scope": "framer-dS4oy",
  "root": "framer-41gftj",
  "def": "udD8h8CuI",
  "classes": {
   "iHGsUgCNx": "framer-v-1f0une2",
   "nLIdiml0u": "framer-v-1o3w39y",
   "udD8h8CuI": "framer-v-41gftj",
   "yYnb3XClN": "framer-v-12ovvab"
  },
  "names": {
   "yYnb3XClN": "Blue",
   "iHGsUgCNx": "Coral",
   "nLIdiml0u": "Ink",
   "udD8h8CuI": "Lime"
  },
  "gestures": {},
  "t": {
   "framer-41gftj": 10,
   "framer-1vg8w1c": 10,
   "framer-96ys9l": 10,
   "framer-1bng47p": 10,
   "framer-1j5spf": 10,
   "framer-gnnu6n": 10
  },
  "parts": [
   {
    "cls": "framer-41gftj",
    "def": {
     "backgroundColor": "var(--token-8de3ee36-bd3f-47c5-b0ea-ac74ca100a83)"
    },
    "v": {
     "iHGsUgCNx": {
      "backgroundColor": "var(--token-4f768e9f-7004-4b54-a451-c825b1815914)"
     },
     "nLIdiml0u": {
      "backgroundColor": "var(--token-41aea45d-2894-4d03-acf2-e27640811581)"
     },
     "yYnb3XClN": {
      "backgroundColor": "var(--token-9491309a-b268-4469-8d57-6daa35264023)"
     }
    }
   }
  ]
 },
 "ProductFolder": {
  "scope": "framer-cbk6i",
  "root": "framer-kmiuhn",
  "def": "pGndZFjV5",
  "classes": {
   "pGndZFjV5": "framer-v-kmiuhn",
   "WP_jIjdkF": "framer-v-1f9jezn"
  },
  "names": {
   "pGndZFjV5": "Closed",
   "WP_jIjdkF": "Phone"
  },
  "gestures": {
   "pGndZFjV5": {
    "hover": true
   }
  },
  "t": {
   "framer-kmiuhn": 11,
   "framer-999hsr": 11,
   "framer-13flemw": 11,
   "framer-p41sk3": 11,
   "framer-77qura": 11,
   "framer-umzppn": 11,
   "framer-57ym93": 11,
   "framer-1aog2u": 11,
   "framer-qn7a4m": 11,
   "framer-73one2": 11,
   "framer-el5mkx": 11,
   "framer-1da476z": 11,
   "framer-1u49irj": 11,
   "framer-ylc7ly": 11,
   "framer-663w2v": 11,
   "framer-1mhdh1v": 11,
   "framer-1kdlfma": 11
  },
  "parts": [
   {
    "cls": "framer-13flemw",
    "def": {
     "borderBottomLeftRadius": 24,
     "borderBottomRightRadius": 24,
     "borderTopLeftRadius": 24,
     "borderTopRightRadius": 24
    },
    "v": {
     "WP_jIjdkF": {
      "borderBottomLeftRadius": 18,
      "borderBottomRightRadius": 18,
      "borderTopLeftRadius": 18,
      "borderTopRightRadius": 18
     }
    }
   },
   {
    "cls": "framer-p41sk3",
    "def": {
     "borderBottomLeftRadius": 12,
     "borderBottomRightRadius": 12,
     "borderTopLeftRadius": 12,
     "borderTopRightRadius": 12
    },
    "v": {
     "WP_jIjdkF": {
      "borderBottomLeftRadius": 9,
      "borderBottomRightRadius": 9,
      "borderTopLeftRadius": 9,
      "borderTopRightRadius": 9
     }
    }
   },
   {
    "cls": "framer-77qura",
    "def": {
     "borderBottomLeftRadius": 14,
     "borderBottomRightRadius": 14,
     "borderTopLeftRadius": 14,
     "borderTopRightRadius": 14,
     "rotate": -9
    },
    "v": {
     "pGndZFjV5-hover": {
      "rotate": -16
     },
     "WP_jIjdkF": {
      "borderBottomLeftRadius": 10,
      "borderBottomRightRadius": 10,
      "borderTopLeftRadius": 10,
      "borderTopRightRadius": 10
     }
    }
   },
   {
    "cls": "framer-umzppn",
    "def": {
     "borderBottomLeftRadius": 14,
     "borderBottomRightRadius": 14,
     "borderTopLeftRadius": 14,
     "borderTopRightRadius": 14,
     "rotate": 2
    },
    "v": {
     "pGndZFjV5-hover": {
      "rotate": -2
     },
     "WP_jIjdkF": {
      "borderBottomLeftRadius": 10,
      "borderBottomRightRadius": 10,
      "borderTopLeftRadius": 10,
      "borderTopRightRadius": 10
     }
    }
   },
   {
    "cls": "framer-57ym93",
    "def": {
     "borderBottomLeftRadius": 14,
     "borderBottomRightRadius": 14,
     "borderTopLeftRadius": 14,
     "borderTopRightRadius": 14,
     "rotate": 9
    },
    "v": {
     "pGndZFjV5-hover": {
      "rotate": 15
     },
     "WP_jIjdkF": {
      "borderBottomLeftRadius": 10,
      "borderBottomRightRadius": 10,
      "borderTopLeftRadius": 10,
      "borderTopRightRadius": 10
     }
    }
   },
   {
    "cls": "framer-1aog2u",
    "def": {
     "borderBottomLeftRadius": 24,
     "borderBottomRightRadius": 24,
     "borderTopLeftRadius": 24,
     "borderTopRightRadius": 24
    },
    "v": {
     "WP_jIjdkF": {
      "borderBottomLeftRadius": 18,
      "borderBottomRightRadius": 18,
      "borderTopLeftRadius": 18,
      "borderTopRightRadius": 18
     }
    }
   },
   {
    "cls": "framer-qn7a4m",
    "def": {
     "borderBottomLeftRadius": 6,
     "borderBottomRightRadius": 6,
     "borderTopLeftRadius": 6,
     "borderTopRightRadius": 6,
     "rotate": -8
    },
    "v": {
     "pGndZFjV5-hover": {
      "rotate": -14
     },
     "WP_jIjdkF": {
      "borderBottomLeftRadius": 5,
      "borderBottomRightRadius": 5,
      "borderTopLeftRadius": 5,
      "borderTopRightRadius": 5
     }
    }
   },
   {
    "cls": "framer-el5mkx",
    "def": {
     "borderBottomLeftRadius": 15,
     "borderBottomRightRadius": 15,
     "borderTopLeftRadius": 15,
     "borderTopRightRadius": 15,
     "rotate": 8
    },
    "v": {
     "pGndZFjV5-hover": {
      "rotate": 14
     },
     "WP_jIjdkF": {
      "borderBottomLeftRadius": 11,
      "borderBottomRightRadius": 11,
      "borderTopLeftRadius": 11,
      "borderTopRightRadius": 11
     }
    }
   }
  ]
 },
 "FeatureCard": {
  "scope": "framer-EqQ6P",
  "root": "framer-a30c81",
  "def": "I3GhJtHHA",
  "classes": {
   "I3GhJtHHA": "framer-v-a30c81",
   "Id97AE_SN": "framer-v-q34eii",
   "OyxrgnAMX": "framer-v-1blydkb",
   "VnAQyXsNM": "framer-v-tchrob"
  },
  "names": {
   "OyxrgnAMX": "Banks",
   "VnAQyXsNM": "Cards",
   "Id97AE_SN": "Forecast",
   "I3GhJtHHA": "Spending"
  },
  "gestures": {
   "I3GhJtHHA": {
    "hover": true
   },
   "Id97AE_SN": {
    "hover": true
   },
   "OyxrgnAMX": {
    "hover": true
   },
   "VnAQyXsNM": {
    "hover": true
   }
  },
  "t": {
   "framer-a30c81": 10,
   "framer-187q2s7": 10,
   "framer-1scd6vw": 10,
   "framer-yurl9o": 10,
   "framer-azl4lm": 10,
   "framer-1l6eope": 10,
   "framer-1e3bili": 10,
   "framer-1qw4r6j": 10,
   "framer-1vp0g4v": 10,
   "framer-16srdzv": 10,
   "framer-1gl6d1u": 10,
   "framer-qdchqj": 10,
   "framer-1tiqh9h": 10,
   "framer-srf258": 10,
   "framer-d6crq0": 10,
   "framer-15piv8z": 10,
   "framer-107j9kx": 10,
   "framer-i058fo": 10,
   "framer-1i27bru": 10,
   "framer-cdhn23": 10,
   "framer-1agr4f": 10,
   "framer-1hfri6e": 10,
   "framer-1rlbq1a": 10,
   "framer-n3ul5t": 10,
   "framer-5xr96e": 10,
   "framer-19a560t": 10,
   "framer-17e0a6g": 10,
   "framer-c02ucm": 10,
   "framer-1mumura": 10,
   "framer-pz0m4u": 10,
   "framer-1ea7p3w": 10,
   "framer-slmatn": 10,
   "framer-1sshmgs": 10,
   "framer-16lnncd": 10,
   "framer-8pxt83": 10,
   "framer-1mljdw7": 10,
   "framer-1izjc0y": 10,
   "framer-11xsbzk": 10,
   "framer-93j1ie": 10,
   "framer-1xr7zri": 10,
   "framer-mvnnqv": 10,
   "framer-kvckkr": 10,
   "framer-pm1h4e": 10,
   "framer-11bbrax": 10,
   "framer-1ajb0rk": 10,
   "framer-t2san8": 10,
   "framer-sts08c": 10,
   "framer-1nm2e7m": 10,
   "framer-2nl14y": 10,
   "framer-2h1ese": 10,
   "framer-196yctt": 10,
   "framer-1eoo3xx": 10,
   "framer-1muj1j2": 10,
   "framer-igg587": 10,
   "framer-143ql9": 10,
   "framer-bjq43t": 10,
   "framer-guwmyk": 10,
   "framer-ymsky9": 10,
   "framer-1lckge2": 10,
   "framer-1tvuori": 10,
   "framer-1m176ow": 10,
   "framer-11divbn": 10,
   "framer-vhyrzp": 10,
   "framer-193jtnj": 10,
   "framer-1ir5uii": 10,
   "framer-5zzuob": 10,
   "framer-17hop1j": 10,
   "framer-9kygmf": 10,
   "framer-fnb655": 10,
   "framer-s4utlv": 10,
   "framer-z544p": 10,
   "framer-310ex0": 10,
   "framer-165mbx0": 12,
   "framer-15ylnke": 13,
   "framer-154bzdy": 14,
   "framer-1jtnr7s": 15,
   "framer-krr2wz": 16,
   "framer-1djcu8d": 17,
   "framer-qowdp2": 18,
   "framer-vskt8d": 19,
   "framer-1hxdvta": 20,
   "framer-1dcqh0o": 21,
   "framer-6k3xa9": 10,
   "framer-4tq6ul": 10
  },
  "parts": [
   {
    "cls": "framer-a30c81",
    "def": {
     "backgroundColor": "var(--token-dc5d3ffd-db03-41bd-8265-f8668ab12f72)"
    },
    "v": {
     "I3GhJtHHA-hover": {
      "backgroundColor": "var(--token-3e5e4f46-604f-47d9-b943-35de2c6526b5)"
     },
     "Id97AE_SN-hover": {
      "backgroundColor": "var(--token-3e5e4f46-604f-47d9-b943-35de2c6526b5)"
     },
     "OyxrgnAMX-hover": {
      "backgroundColor": "var(--token-3e5e4f46-604f-47d9-b943-35de2c6526b5)"
     },
     "VnAQyXsNM-hover": {
      "backgroundColor": "var(--token-3e5e4f46-604f-47d9-b943-35de2c6526b5)"
     }
    }
   },
   {
    "cls": "framer-slmatn",
    "def": {
     "rotate": 0
    },
    "v": {
     "OyxrgnAMX-hover": {
      "rotate": 6
     }
    }
   },
   {
    "cls": "framer-1sshmgs",
    "def": {
     "rotate": 0
    },
    "v": {
     "OyxrgnAMX-hover": {
      "rotate": -5
     }
    }
   },
   {
    "cls": "framer-sts08c",
    "def": {
     "rotate": 14
    },
    "v": {
     "VnAQyXsNM-hover": {
      "rotate": 20
     }
    }
   },
   {
    "cls": "framer-igg587",
    "def": {
     "rotate": -8
    },
    "v": {
     "VnAQyXsNM-hover": {
      "rotate": -16
     }
    }
   },
   {
    "cls": "framer-1m176ow",
    "def": {
     "rotate": 4
    },
    "v": {
     "VnAQyXsNM-hover": {
      "rotate": 0
     }
    }
   },
   {
    "cls": "framer-6k3xa9",
    "def": {
     "--border-color": "var(--token-bdcd5add-4d55-4d64-bedd-a5b4a92cf17a)",
     "backgroundColor": "var(--token-508d8289-25ef-4942-8ace-93b0f73882a7)",
     "rotate": 0
    },
    "v": {
     "I3GhJtHHA-hover": {
      "--border-color": "var(--token-466e4a58-6ec1-449a-bca9-bc6fd3683eeb)",
      "backgroundColor": "var(--token-466e4a58-6ec1-449a-bca9-bc6fd3683eeb)",
      "rotate": 90
     },
     "Id97AE_SN-hover": {
      "--border-color": "var(--token-466e4a58-6ec1-449a-bca9-bc6fd3683eeb)",
      "backgroundColor": "var(--token-466e4a58-6ec1-449a-bca9-bc6fd3683eeb)",
      "rotate": 90
     },
     "OyxrgnAMX-hover": {
      "--border-color": "var(--token-466e4a58-6ec1-449a-bca9-bc6fd3683eeb)",
      "backgroundColor": "var(--token-466e4a58-6ec1-449a-bca9-bc6fd3683eeb)",
      "rotate": 90
     },
     "VnAQyXsNM-hover": {
      "--border-color": "var(--token-466e4a58-6ec1-449a-bca9-bc6fd3683eeb)",
      "backgroundColor": "var(--token-466e4a58-6ec1-449a-bca9-bc6fd3683eeb)",
      "rotate": 90
     }
    }
   },
   {
    "cls": "framer-4tq6ul",
    "def": {
     "--21h8s6": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
    },
    "v": {
     "I3GhJtHHA-hover": {
      "--21h8s6": "var(--token-ad88ec39-610d-4049-b505-52d900326a21)"
     },
     "Id97AE_SN-hover": {
      "--21h8s6": "var(--token-ad88ec39-610d-4049-b505-52d900326a21)"
     },
     "OyxrgnAMX-hover": {
      "--21h8s6": "var(--token-ad88ec39-610d-4049-b505-52d900326a21)"
     },
     "VnAQyXsNM-hover": {
      "--21h8s6": "var(--token-ad88ec39-610d-4049-b505-52d900326a21)"
     }
    }
   }
  ]
 },
 "Segmented": {
  "scope": "framer-OkXDT",
  "root": "framer-145pz34",
  "def": "rBT3rUKc6",
  "classes": {
   "dQRaunYk2": "framer-v-1qdx6q3",
   "rBT3rUKc6": "framer-v-145pz34",
   "VVB3_RNNU": "framer-v-1d74uo8"
  },
  "names": {
   "rBT3rUKc6": "First",
   "dQRaunYk2": "Second",
   "VVB3_RNNU": "Third"
  },
  "gestures": {},
  "t": {
   "framer-145pz34": 22,
   "framer-qw3e6g": 22,
   "framer-1arq3ga": 22,
   "framer-1qm28o0": 22,
   "framer-1nnbdag": 22,
   "framer-r6mx37": 22,
   "framer-1xxsxqc": 22
  },
  "parts": [
   {
    "cls": "framer-qw3e6g",
    "def": {
     "backgroundColor": "var(--token-508d8289-25ef-4942-8ace-93b0f73882a7)"
    },
    "v": {
     "dQRaunYk2": {
      "backgroundColor": "var(--token-41aea45d-2894-4d03-acf2-e27640811581)"
     },
     "VVB3_RNNU": {
      "backgroundColor": "var(--token-41aea45d-2894-4d03-acf2-e27640811581)"
     }
    }
   },
   {
    "cls": "framer-1arq3ga",
    "def": {
     "--extracted-r6o4lv": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
    },
    "v": {
     "dQRaunYk2": {
      "--extracted-r6o4lv": "var(--token-ad88ec39-610d-4049-b505-52d900326a21)"
     },
     "VVB3_RNNU": {
      "--extracted-r6o4lv": "var(--token-ad88ec39-610d-4049-b505-52d900326a21)"
     }
    }
   },
   {
    "cls": "framer-1qm28o0",
    "def": {
     "backgroundColor": "var(--token-41aea45d-2894-4d03-acf2-e27640811581)"
    },
    "v": {
     "dQRaunYk2": {
      "backgroundColor": "var(--token-508d8289-25ef-4942-8ace-93b0f73882a7)"
     }
    }
   },
   {
    "cls": "framer-1nnbdag",
    "def": {
     "--extracted-r6o4lv": "var(--token-ad88ec39-610d-4049-b505-52d900326a21)"
    },
    "v": {
     "dQRaunYk2": {
      "--extracted-r6o4lv": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     }
    }
   },
   {
    "cls": "framer-r6mx37",
    "def": {
     "backgroundColor": "var(--token-41aea45d-2894-4d03-acf2-e27640811581)"
    },
    "v": {
     "VVB3_RNNU": {
      "backgroundColor": "var(--token-508d8289-25ef-4942-8ace-93b0f73882a7)"
     }
    }
   },
   {
    "cls": "framer-1xxsxqc",
    "def": {
     "--extracted-r6o4lv": "var(--token-ad88ec39-610d-4049-b505-52d900326a21)"
    },
    "v": {
     "VVB3_RNNU": {
      "--extracted-r6o4lv": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
     }
    }
   }
  ]
 },
 "TeamCard": {
  "scope": "framer-YMiYp",
  "root": "framer-lum8ya",
  "def": "WJnSpkApm",
  "classes": {
   "gu4zFNYbR": "framer-v-188veto",
   "WJnSpkApm": "framer-v-lum8ya"
  },
  "names": {
   "WJnSpkApm": "Default",
   "gu4zFNYbR": "Phone"
  },
  "gestures": {
   "WJnSpkApm": {
    "hover": true
   }
  },
  "t": {
   "framer-lum8ya": 2,
   "framer-2v8esi": 2,
   "framer-5gaaba": 2,
   "framer-o636vg": 2,
   "framer-1kww3z": 2,
   "framer-2drci": 2,
   "framer-uwwth9": 2,
   "framer-14l57da": 2,
   "framer-1ptry8r": 2,
   "framer-1rv647n": 2,
   "framer-1b6nus6": 2,
   "framer-1isxuz5": 2
  },
  "parts": [
   {
    "cls": "framer-lum8ya",
    "def": {
     "--border-color": "var(--token-bdcd5add-4d55-4d64-bedd-a5b4a92cf17a)",
     "backgroundColor": "var(--token-dc5d3ffd-db03-41bd-8265-f8668ab12f72)",
     "borderBottomLeftRadius": 28,
     "borderBottomRightRadius": 28,
     "borderTopLeftRadius": 28,
     "borderTopRightRadius": 28,
     "boxShadow": "none"
    },
    "v": {
     "WJnSpkApm-hover": {
      "--border-color": "var(--token-3f00d7d1-ee6e-4c28-a9e3-8784632eb66b)",
      "backgroundColor": "var(--token-508d8289-25ef-4942-8ace-93b0f73882a7)",
      "boxShadow": "0px 24px 40px -24px rgba(20, 20, 20, 0.28)"
     },
     "gu4zFNYbR": {
      "borderBottomLeftRadius": 24,
      "borderBottomRightRadius": 24,
      "borderTopLeftRadius": 24,
      "borderTopRightRadius": 24
     }
    }
   },
   {
    "cls": "framer-2v8esi",
    "def": {
     "borderBottomLeftRadius": 20,
     "borderBottomRightRadius": 20,
     "borderTopLeftRadius": 20,
     "borderTopRightRadius": 20
    },
    "v": {
     "gu4zFNYbR": {
      "borderBottomLeftRadius": 18,
      "borderBottomRightRadius": 18,
      "borderTopLeftRadius": 18,
      "borderTopRightRadius": 18
     }
    }
   },
   {
    "cls": "framer-5gaaba",
    "def": {
     "filter": "grayscale(1)",
     "scale": 1
    },
    "v": {
     "WJnSpkApm-hover": {
      "filter": "grayscale(0)",
      "scale": 1.06
     }
    }
   },
   {
    "cls": "framer-1b6nus6",
    "def": {
     "--border-color": "var(--token-bdcd5add-4d55-4d64-bedd-a5b4a92cf17a)",
     "backgroundColor": "var(--token-508d8289-25ef-4942-8ace-93b0f73882a7)"
    },
    "v": {
     "WJnSpkApm-hover": {
      "--border-color": "var(--token-e74bb192-828a-4c9f-acc8-19214660ae49)",
      "backgroundColor": "var(--token-e74bb192-828a-4c9f-acc8-19214660ae49)"
     }
    }
   },
   {
    "cls": "framer-1isxuz5",
    "def": {
     "--21h8s6": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
    },
    "v": {
     "WJnSpkApm-hover": {
      "--21h8s6": "var(--token-fe071916-0f2a-4756-9664-46195872684d)"
     }
    }
   }
  ]
 },
 "RoleRow": {
  "scope": "framer-X2RrV",
  "root": "framer-11kve7c",
  "def": "FNHfwOZuf",
  "classes": {
   "FNHfwOZuf": "framer-v-11kve7c",
   "NwnR7rIdt": "framer-v-g56i3o"
  },
  "names": {
   "FNHfwOZuf": "Desktop",
   "NwnR7rIdt": "Phone"
  },
  "gestures": {
   "FNHfwOZuf": {
    "hover": true
   }
  },
  "t": {
   "framer-11kve7c": 2,
   "framer-12wdy37": 2,
   "framer-1tjdcz0": 2,
   "framer-1magz54": 2,
   "framer-42x2w3": 2,
   "framer-yneqjo": 2,
   "framer-c0fwcn": 2,
   "framer-u7h5l0": 2,
   "framer-8b3jdl": 2,
   "framer-1nu7ww1": 2,
   "framer-1qjwixt": 2,
   "framer-1d3f1ot": 2,
   "framer-zwzl65": 3,
   "framer-17l7i73": 3,
   "framer-o0msll": 3
  },
  "parts": [
   {
    "cls": "framer-11kve7c",
    "def": {
     "--border-color": "var(--token-bdcd5add-4d55-4d64-bedd-a5b4a92cf17a)",
     "backgroundColor": "var(--token-508d8289-25ef-4942-8ace-93b0f73882a7)"
    },
    "v": {
     "FNHfwOZuf-hover": {
      "--border-color": "var(--token-3f00d7d1-ee6e-4c28-a9e3-8784632eb66b)",
      "backgroundColor": "var(--token-dc5d3ffd-db03-41bd-8265-f8668ab12f72)"
     }
    }
   },
   {
    "cls": "framer-1d3f1ot",
    "def": {
     "backgroundColor": "var(--token-3e5e4f46-604f-47d9-b943-35de2c6526b5)"
    },
    "v": {
     "FNHfwOZuf-hover": {
      "backgroundColor": "var(--token-466e4a58-6ec1-449a-bca9-bc6fd3683eeb)"
     }
    }
   },
   {
    "cls": "framer-17l7i73",
    "def": {
     "--21h8s6": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
    },
    "v": {
     "FNHfwOZuf-hover": {
      "--21h8s6": "var(--token-ad88ec39-610d-4049-b505-52d900326a21)"
     }
    }
   },
   {
    "cls": "framer-o0msll",
    "def": {
     "--21h8s6": "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)"
    },
    "v": {
     "FNHfwOZuf-hover": {
      "--21h8s6": "var(--token-ad88ec39-610d-4049-b505-52d900326a21)"
     }
    }
   }
  ]
 }
};
export type SpecName = keyof typeof RAW;
export const SPECS = RAW as unknown as Record<SpecName, Spec>;
