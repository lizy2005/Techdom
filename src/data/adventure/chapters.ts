import type { AdventureChapter } from "../../types/adventure";

// Dependencies and map positions are maintained independently of the question bank.
export const chapters: AdventureChapter[] = [
  {
    "id": "hash",
    "title": "哈希",
    "description": "用集合与映射识别重复、分组和连续关系。",
    "prerequisites": [],
    "problems": [
      {
        "problemId": 1,
        "kind": "review"
      },
      {
        "problemId": 49,
        "kind": "review"
      },
      {
        "problemId": 128,
        "kind": "boss"
      },
      {
        "problemId": 202,
        "kind": "transfer"
      }
    ],
    "position": {
      "x": 45,
      "y": 190
    }
  },
  {
    "id": "two-pointers",
    "title": "双指针",
    "description": "练习相向、同向指针与边界不变量。",
    "prerequisites": [
      "hash"
    ],
    "problems": [
      {
        "problemId": 283,
        "kind": "review"
      },
      {
        "problemId": 11,
        "kind": "review"
      },
      {
        "problemId": 15,
        "kind": "review"
      },
      {
        "problemId": 42,
        "kind": "boss"
      },
      {
        "problemId": 167,
        "kind": "transfer"
      }
    ],
    "position": {
      "x": 355,
      "y": 40
    }
  },
  {
    "id": "window",
    "title": "滑动窗口",
    "description": "维护窗口状态，判断何时收缩与扩张。",
    "prerequisites": [
      "two-pointers"
    ],
    "problems": [
      {
        "problemId": 3,
        "kind": "review"
      },
      {
        "problemId": 438,
        "kind": "review"
      },
      {
        "problemId": 209,
        "kind": "transfer"
      },
      {
        "problemId": 567,
        "kind": "boss"
      }
    ],
    "position": {
      "x": 665,
      "y": 40
    }
  },
  {
    "id": "substring",
    "title": "子串",
    "description": "结合前缀和、窗口与单调队列处理子串。",
    "prerequisites": [
      "window",
      "arrays"
    ],
    "problems": [
      {
        "problemId": 560,
        "kind": "review"
      },
      {
        "problemId": 239,
        "kind": "review"
      },
      {
        "problemId": 76,
        "kind": "boss"
      },
      {
        "problemId": 974,
        "kind": "transfer"
      }
    ],
    "position": {
      "x": 975,
      "y": 40
    }
  },
  {
    "id": "arrays",
    "title": "普通数组",
    "description": "复习区间、前缀积、原地修改与连续子数组。",
    "prerequisites": [
      "hash"
    ],
    "problems": [
      {
        "problemId": 53,
        "kind": "review"
      },
      {
        "problemId": 56,
        "kind": "review"
      },
      {
        "problemId": 189,
        "kind": "review"
      },
      {
        "problemId": 238,
        "kind": "review"
      },
      {
        "problemId": 41,
        "kind": "boss"
      },
      {
        "problemId": 918,
        "kind": "transfer"
      }
    ],
    "position": {
      "x": 355,
      "y": 190
    }
  },
  {
    "id": "matrix",
    "title": "矩阵",
    "description": "在二维空间中维护遍历顺序与搜索边界。",
    "prerequisites": [
      "arrays"
    ],
    "problems": [
      {
        "problemId": 73,
        "kind": "review"
      },
      {
        "problemId": 54,
        "kind": "review"
      },
      {
        "problemId": 48,
        "kind": "review"
      },
      {
        "problemId": 240,
        "kind": "boss"
      },
      {
        "problemId": 59,
        "kind": "transfer"
      }
    ],
    "position": {
      "x": 665,
      "y": 190
    }
  },
  {
    "id": "linked-list",
    "title": "链表",
    "description": "从指针重连进阶到排序、缓存与分组反转。",
    "prerequisites": [
      "hash"
    ],
    "problems": [
      {
        "problemId": 160,
        "kind": "review"
      },
      {
        "problemId": 206,
        "kind": "review"
      },
      {
        "problemId": 234,
        "kind": "review"
      },
      {
        "problemId": 141,
        "kind": "review"
      },
      {
        "problemId": 142,
        "kind": "review"
      },
      {
        "problemId": 21,
        "kind": "review"
      },
      {
        "problemId": 2,
        "kind": "review"
      },
      {
        "problemId": 19,
        "kind": "review"
      },
      {
        "problemId": 24,
        "kind": "review"
      },
      {
        "problemId": 25,
        "kind": "boss"
      },
      {
        "problemId": 138,
        "kind": "review"
      },
      {
        "problemId": 148,
        "kind": "review"
      },
      {
        "problemId": 23,
        "kind": "review"
      },
      {
        "problemId": 146,
        "kind": "review"
      },
      {
        "problemId": 92,
        "kind": "transfer"
      }
    ],
    "position": {
      "x": 355,
      "y": 340
    }
  },
  {
    "id": "binary-tree",
    "title": "二叉树",
    "description": "掌握遍历、递归返回值与路径问题。",
    "prerequisites": [
      "linked-list"
    ],
    "problems": [
      {
        "problemId": 94,
        "kind": "review"
      },
      {
        "problemId": 104,
        "kind": "review"
      },
      {
        "problemId": 226,
        "kind": "review"
      },
      {
        "problemId": 101,
        "kind": "review"
      },
      {
        "problemId": 543,
        "kind": "review"
      },
      {
        "problemId": 102,
        "kind": "review"
      },
      {
        "problemId": 108,
        "kind": "review"
      },
      {
        "problemId": 98,
        "kind": "review"
      },
      {
        "problemId": 230,
        "kind": "review"
      },
      {
        "problemId": 199,
        "kind": "review"
      },
      {
        "problemId": 114,
        "kind": "review"
      },
      {
        "problemId": 105,
        "kind": "review"
      },
      {
        "problemId": 437,
        "kind": "review"
      },
      {
        "problemId": 236,
        "kind": "review"
      },
      {
        "problemId": 124,
        "kind": "boss"
      },
      {
        "problemId": 450,
        "kind": "transfer"
      }
    ],
    "position": {
      "x": 665,
      "y": 340
    }
  },
  {
    "id": "graph",
    "title": "图论",
    "description": "练习图遍历、拓扑排序与前缀树。",
    "prerequisites": [
      "binary-tree"
    ],
    "problems": [
      {
        "problemId": 200,
        "kind": "review"
      },
      {
        "problemId": 994,
        "kind": "review"
      },
      {
        "problemId": 207,
        "kind": "review"
      },
      {
        "problemId": 208,
        "kind": "boss"
      },
      {
        "problemId": 210,
        "kind": "transfer"
      }
    ],
    "position": {
      "x": 975,
      "y": 340
    }
  },
  {
    "id": "backtracking",
    "title": "回溯",
    "description": "明确搜索树的选择、剪枝与撤销操作。",
    "prerequisites": [
      "binary-tree"
    ],
    "problems": [
      {
        "problemId": 46,
        "kind": "review"
      },
      {
        "problemId": 78,
        "kind": "review"
      },
      {
        "problemId": 17,
        "kind": "review"
      },
      {
        "problemId": 39,
        "kind": "review"
      },
      {
        "problemId": 22,
        "kind": "review"
      },
      {
        "problemId": 79,
        "kind": "review"
      },
      {
        "problemId": 131,
        "kind": "review"
      },
      {
        "problemId": 51,
        "kind": "boss"
      },
      {
        "problemId": 40,
        "kind": "transfer"
      }
    ],
    "position": {
      "x": 975,
      "y": 490
    }
  },
  {
    "id": "binary-search",
    "title": "二分查找",
    "description": "用循环不变量处理边界与有序性。",
    "prerequisites": [
      "arrays"
    ],
    "problems": [
      {
        "problemId": 35,
        "kind": "review"
      },
      {
        "problemId": 74,
        "kind": "review"
      },
      {
        "problemId": 34,
        "kind": "review"
      },
      {
        "problemId": 33,
        "kind": "review"
      },
      {
        "problemId": 153,
        "kind": "review"
      },
      {
        "problemId": 4,
        "kind": "boss"
      },
      {
        "problemId": 162,
        "kind": "transfer"
      }
    ],
    "position": {
      "x": 665,
      "y": 490
    }
  },
  {
    "id": "stack",
    "title": "栈",
    "description": "用栈保存待处理信息，练习单调结构。",
    "prerequisites": [
      "arrays"
    ],
    "problems": [
      {
        "problemId": 20,
        "kind": "review"
      },
      {
        "problemId": 155,
        "kind": "review"
      },
      {
        "problemId": 394,
        "kind": "review"
      },
      {
        "problemId": 739,
        "kind": "review"
      },
      {
        "problemId": 84,
        "kind": "boss"
      },
      {
        "problemId": 496,
        "kind": "transfer"
      }
    ],
    "position": {
      "x": 665,
      "y": 640
    }
  },
  {
    "id": "heap",
    "title": "堆",
    "description": "解决 Top K、动态排序与双堆问题。",
    "prerequisites": [
      "stack",
      "binary-tree"
    ],
    "problems": [
      {
        "problemId": 215,
        "kind": "review"
      },
      {
        "problemId": 347,
        "kind": "review"
      },
      {
        "problemId": 295,
        "kind": "boss"
      },
      {
        "problemId": 973,
        "kind": "transfer"
      }
    ],
    "position": {
      "x": 975,
      "y": 640
    }
  },
  {
    "id": "greedy",
    "title": "贪心",
    "description": "解释局部选择为何能导向全局最优。",
    "prerequisites": [
      "two-pointers",
      "arrays"
    ],
    "problems": [
      {
        "problemId": 121,
        "kind": "review"
      },
      {
        "problemId": 55,
        "kind": "review"
      },
      {
        "problemId": 45,
        "kind": "review"
      },
      {
        "problemId": 763,
        "kind": "boss"
      },
      {
        "problemId": 134,
        "kind": "transfer"
      }
    ],
    "position": {
      "x": 665,
      "y": 790
    }
  },
  {
    "id": "dp",
    "title": "动态规划",
    "description": "建立状态、转移方程和初始化条件。",
    "prerequisites": [
      "greedy",
      "binary-search"
    ],
    "problems": [
      {
        "problemId": 70,
        "kind": "review"
      },
      {
        "problemId": 118,
        "kind": "review"
      },
      {
        "problemId": 198,
        "kind": "review"
      },
      {
        "problemId": 279,
        "kind": "review"
      },
      {
        "problemId": 322,
        "kind": "review"
      },
      {
        "problemId": 139,
        "kind": "review"
      },
      {
        "problemId": 300,
        "kind": "review"
      },
      {
        "problemId": 152,
        "kind": "review"
      },
      {
        "problemId": 416,
        "kind": "review"
      },
      {
        "problemId": 32,
        "kind": "boss"
      },
      {
        "problemId": 213,
        "kind": "transfer"
      }
    ],
    "position": {
      "x": 975,
      "y": 790
    }
  },
  {
    "id": "multidimensional-dp",
    "title": "多维动态规划",
    "description": "在网格与字符串中练习二维状态转移。",
    "prerequisites": [
      "dp"
    ],
    "problems": [
      {
        "problemId": 62,
        "kind": "review"
      },
      {
        "problemId": 64,
        "kind": "review"
      },
      {
        "problemId": 5,
        "kind": "review"
      },
      {
        "problemId": 1143,
        "kind": "review"
      },
      {
        "problemId": 72,
        "kind": "boss"
      },
      {
        "problemId": 115,
        "kind": "transfer"
      }
    ],
    "position": {
      "x": 1285,
      "y": 790
    }
  },
  {
    "id": "techniques",
    "title": "技巧",
    "description": "复习位运算、排列与特殊空间约束。",
    "prerequisites": [
      "hash",
      "arrays"
    ],
    "problems": [
      {
        "problemId": 136,
        "kind": "review"
      },
      {
        "problemId": 169,
        "kind": "review"
      },
      {
        "problemId": 75,
        "kind": "review"
      },
      {
        "problemId": 31,
        "kind": "review"
      },
      {
        "problemId": 287,
        "kind": "boss"
      },
      {
        "problemId": 260,
        "kind": "transfer"
      }
    ],
    "position": {
      "x": 665,
      "y": 940
    }
  }
];

export const chapterById = new Map(chapters.map((chapter) => [chapter.id, chapter]));
