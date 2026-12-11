// Original arcade ratings for characters from the novel and the Monster's tales.
const roster = [
  ["Conor","The boy at 12:07","Conor’s world",108,58,99,78,3,"Tell the Truth","Challenges the monster and demands answers of his own."],
  ["The Monster","The yew tree come alive","Conor’s world",118,100,95,89,4,"Yew Unbound","The walking yew tells three stories and asks for a fourth."],
  ["Grandma","Keeper of the sitting room","Conor’s world",102,81,93,81,3,"Something in Common","Her strict manner hides how much she and Conor understand about each other."],
  ["Lily","Conor’s old friend","Conor’s world",92,49,91,90,2,"A Note","Reaches out when Conor has shut her out."],
  ["Harry","Leader of the school bullies","Conor’s world",98,66,71,92,3,"Look Right Through","Finds that treating Conor as invisible can hurt more than taunting him."],
  ["Dad","Visiting from America","Conor’s world",94,63,78,69,2,"Across the Atlantic","Comes back from his new home in America for a short visit."],
  ["Miss Kwan","Head of Year","Conor’s world",97,78,87,83,2,"See Through It","Sees past Harry’s charm and recognises his bullying."],
  ["Mrs Marl","Conor’s English teacher","Conor’s world",84,53,69,80,1,"Life Writing","Asks the class to turn their own experiences into stories."],
  ["The Prince","The kingdom’s heir","The First Tale",106,85,60,98,4,"Turn the Crowd","Uses a convincing accusation to turn the kingdom against the Queen."],
  ["The Queen","Regent and witch","The First Tale",107,94,86,87,4,"The Yew’s Rescue","A powerful witch whom the monster saves from the crowd."],
  ["The Farmer’s Daughter","The Prince’s companion","The First Tale",88,43,83,71,1,"Midnight Flight","Runs away with the Prince and rests with him beneath a yew."],
  ["The Apothecary","Healer and herbalist","The Second Tale",96,85,80,91,3,"Yew Remedy","Knows the value of the yew and wants to use it for remedies."],
  ["The Parson","Keeper of the churchyard","The Second Tale",92,74,66,79,2,"Bar the Gate","Uses his influence to stand in the Apothecary’s way."],
  ["The Invisible Man","Tired of being unseen","The Third Tale",104,89,94,70,3,"Make Them See","Calls for the monster when he can no longer bear being ignored."],
  ["Anton","One of Harry’s followers","Conor’s world",90,56,65,73,1,"Follow the Lead","Joins in when Harry singles Conor out."],
  ["Sully","One of Harry’s followers","Conor’s world",91,58,68,74,1,"Echo Harry","Repeats Harry’s taunts with Anton close by."]
];

const reactionPortraits = new Map([
  ["Conor", "conor"],
  ["The Monster", "monster"],
  ["Grandma", "grandma"],
  ["Lily", "lily"],
  ["Harry", "harry"],
  ["The Prince", "prince"],
  ["The Parson", "parson"],
  ["Dad", "dad"],
  ["Miss Kwan", "kwan"],
  ["Mrs Marl", "marl"],
  ["The Queen", "queen"],
  ["The Farmer’s Daughter", "daughter"],
  ["The Apothecary", "apothecary"],
  ["The Invisible Man", "invisible"],
  ["Anton", "anton"],
  ["Sully", "sully"]
]);

export const fighters = roster.map(([name,sub,grp,hp,power,anger,intelligence,,move,txt],i)=>{
  const portrait = reactionPortraits.get(name);
  return {
    i,name,sub,grp,hp,power,anger,intelligence,move,txt,
    img:"img/c"+String(i+1).padStart(2,"0")+".webp",
    ...(portrait ? {reactions:{hit:`img/${portrait}-excited.webp`,hurt:`img/${portrait}-hurt.webp`}} : {})
  };
});
export const costs = roster.map(row=>row[7]);
export const groups = [...new Set(fighters.map(fighter=>fighter.grp))];

// Each pose gives the source rectangle and its horizontal anchor.
const conorAtlas = {
  url: new URL("./img/conor-battle.png", import.meta.url).href,
  frames: {
    idle: [111, 15, 173, 375, 87],
    walk: [[515, 16, 203, 373, 101], [917, 13, 206, 376, 106]],
    punch: [77, 440, 289, 355, 91],
    throw: [462, 440, 313, 354, 121],
    kick: [912, 431, 264, 361, 71],
    hurt: [61, 852, 242, 381, 134],
    ko: [482, 945, 247, 286, 133],
    special: [895, 829, 266, 406, 127]
  }
};

const monsterAtlas = {
  url: new URL("./img/monster-battle.png", import.meta.url).href,
  scale: 42/386,
  frames: {
    idle: [75, 11, 243, 386, 125],
    walk: [[481, 11, 261, 385, 137], [894, 10, 267, 386, 142]],
    punch: [44, 428, 333, 379, 131],
    throw: [451, 433, 359, 373, 142],
    kick: [910, 431, 298, 374, 101],
    hurt: [28, 851, 295, 380, 172],
    ko: [437, 912, 321, 323, 181],
    special: [851, 830, 368, 401, 185]
  }
};

const grandmaAtlas = {
  url: new URL("./img/grandma-battle.png", import.meta.url).href,
  scale: 32/375,
  frames: {
    idle: [99, 17, 192, 375, 100],
    walk: [[511, 17, 218, 375, 104], [923, 17, 221, 375, 107]],
    punch: [64, 440, 304, 360, 110],
    throw: [459, 439, 329, 361, 131],
    kick: [926, 438, 275, 362, 79],
    hurt: [59, 848, 238, 386, 140],
    ko: [463, 938, 263, 297, 152],
    special: [898, 832, 279, 402, 132]
  }
};

const harryAtlas = {
  url: new URL("./img/harry-battle.png", import.meta.url).href,
  scale: 32/382,
  frames: {
    idle: [107, 8, 183, 382, 94],
    walk: [[503, 8, 215, 382, 119], [928, 8, 210, 382, 114]],
    punch: [74, 436, 300, 361, 102],
    throw: [466, 434, 311, 363, 130],
    kick: [912, 430, 288, 367, 105],
    hurt: [68, 838, 239, 389, 133],
    ko: [480, 928, 247, 299, 142],
    special: [929, 820, 264, 407, 113]
  }
};

const princeAtlas = {
  url: new URL("./img/prince-battle.png", import.meta.url).href,
  scale: 34/375,
  frames: {
    idle: [104, 15, 188, 375, 96],
    walk: [[508, 16, 221, 377, 110], [924, 16, 229, 376, 112]],
    punch: [72, 438, 288, 357, 103],
    throw: [464, 435, 309, 361, 129],
    kick: [913, 435, 280, 361, 98],
    hurt: [67, 863, 238, 368, 133],
    ko: [468, 942, 266, 294, 150],
    special: [882, 845, 313, 386, 154]
  }
};

const lilyAtlas = {
  url: new URL("./img/lily-battle.png", import.meta.url).href,
  scale: 31/379,
  frames: {
    idle: [111, 13, 177, 379, 88],
    walk: [[516, 14, 206, 376, 99], [917, 14, 217, 376, 113]],
    punch: [77, 437, 297, 357, 97],
    throw: [464, 433, 316, 361, 126],
    kick: [915, 433, 270, 361, 90],
    hurt: [71, 845, 234, 388, 128],
    ko: [481, 937, 244, 297, 134],
    special: [935, 820, 255, 416, 95]
  }
};

const parsonAtlas = {
  url: new URL("./img/parson-battle.png", import.meta.url).href,
  scale: 34/381,
  frames: {
    idle: [100, 12, 188, 381, 99],
    walk: [[506, 12, 210, 381, 109], [912, 12, 222, 381, 118]],
    punch: [74, 435, 285, 361, 100],
    throw: [456, 435, 307, 361, 134],
    kick: [908, 433, 269, 362, 97],
    hurt: [58, 841, 246, 391, 141],
    ko: [451, 934, 276, 299, 164],
    special: [905, 828, 280, 405, 125]
  }
};

const queenAtlas = {
  url: new URL("./img/queen-battle.png", import.meta.url).href,
  scale: 35/385,
  frames: {
    idle: [88, 8, 199, 385, 113],
    walk: [[497, 8, 218, 385, 125], [914, 8, 217, 385, 128]],
    punch: [62, 427, 294, 359, 114],
    throw: [471, 427, 295, 360, 125],
    kick: [909, 426, 270, 361, 108],
    hurt: [68, 828, 216, 387, 133],
    ko: [449, 932, 272, 283, 173],
    special: [887, 818, 250, 397, 155]
  }
};

const dadAtlas = {
  url: new URL("./img/dad-battle.png", import.meta.url).href,
  scale: 34/369,
  frames: {
    idle: [104, 24, 193, 369, 96],
    walk: [[504, 24, 219, 372, 114], [920, 24, 228, 372, 116]],
    punch: [66, 443, 296, 353, 109],
    throw: [462, 443, 316, 352, 131],
    kick: [909, 443, 287, 354, 102],
    hurt: [65, 852, 227, 378, 135],
    ko: [461, 934, 266, 298, 157],
    special: [896, 839, 237, 391, 140]
  }
};

const apothecaryAtlas = {
  url: new URL("./img/apothecary-battle.png", import.meta.url).href,
  scale: 33/376,
  frames: {
    idle: [106, 14, 191, 376, 94],
    walk: [[499, 14, 232, 375, 119], [917, 14, 230, 376, 119]],
    punch: [72, 431, 300, 355, 103],
    throw: [459, 431, 304, 356, 134],
    kick: [910, 427, 276, 359, 101],
    hurt: [60, 837, 245, 393, 140],
    ko: [451, 928, 280, 299, 167],
    special: [882, 825, 263, 405, 154]
  }
};

const kwanAtlas = {
  url: new URL("./img/kwan-battle.png", import.meta.url).href,
  scale: 33/373,
  frames: {
    idle: [113, 17, 172, 373, 88],
    walk: [[522, 18, 196, 371, 100], [930, 18, 209, 372, 112]],
    punch: [76, 439, 280, 356, 100],
    throw: [471, 439, 296, 356, 125],
    kick: [929, 439, 254, 356, 88],
    hurt: [68, 856, 223, 367, 133],
    ko: [484, 934, 229, 289, 138],
    special: [909, 840, 229, 383, 133]
  }
};

const marlAtlas = {
  url: new URL("./img/marl-battle.png", import.meta.url).href,
  scale: 34/376,
  frames: {
    idle: [110, 17, 175, 376, 91],
    walk: [[514, 16, 205, 377, 108], [920, 17, 209, 376, 122]],
    punch: [76, 438, 287, 358, 100],
    throw: [470, 437, 297, 359, 126],
    kick: [920, 435, 265, 360, 97],
    hurt: [62, 854, 230, 376, 139],
    ko: [475, 932, 239, 301, 147],
    special: [885, 833, 245, 400, 157]
  }
};

const daughterAtlas = {
  url: new URL("./img/daughter-battle.png", import.meta.url).href,
  scale: 32/373,
  frames: {
    idle: [114, 11, 175, 373, 89],
    walk: [[509, 12, 211, 371, 118], [928, 13, 209, 371, 123]],
    punch: [70, 430, 278, 354, 108],
    throw: [473, 430, 296, 353, 129],
    kick: [931, 430, 261, 354, 95],
    hurt: [64, 841, 227, 364, 139],
    ko: [462, 909, 250, 296, 165],
    special: [861, 859, 367, 346, 190]
  }
};

const invisibleAtlas = {
  url: new URL("./img/invisible-battle.png", import.meta.url).href,
  scale: 35/378,
  frames: {
    idle: [109, 12, 178, 378, 90],
    walk: [[509, 13, 208, 377, 106], [917, 12, 210, 378, 113]],
    punch: [72, 437, 286, 358, 102],
    throw: [466, 436, 306, 357, 124],
    kick: [914, 431, 260, 361, 91],
    hurt: [58, 850, 235, 381, 141],
    ko: [474, 944, 238, 288, 141],
    special: [865, 825, 318, 408, 165]
  }
};

const antonAtlas = {
  url: new URL("./img/anton-battle.png", import.meta.url).href,
  scale: 33/389,
  frames: {
    idle: [102, 9, 197, 389, 97],
    walk: [[491, 12, 232, 388, 124], [894, 10, 240, 389, 136]],
    punch: [64, 437, 297, 367, 110],
    throw: [453, 431, 316, 373, 137],
    kick: [891, 430, 292, 374, 114],
    hurt: [62, 846, 247, 388, 137],
    ko: [456, 928, 268, 307, 159],
    special: [867, 832, 306, 402, 163]
  }
};

const sullyAtlas = {
  url: new URL("./img/sully-battle.png", import.meta.url).href,
  scale: 31/374,
  frames: {
    idle: [115, 17, 181, 374, 87],
    walk: [[515, 17, 212, 374, 109], [923, 17, 207, 374, 122]],
    punch: [84, 436, 285, 355, 93],
    throw: [465, 436, 307, 355, 133],
    kick: [917, 436, 269, 356, 103],
    hurt: [69, 844, 237, 374, 133],
    ko: [483, 933, 247, 285, 141],
    special: [868, 830, 271, 388, 177]
  }
};

export const sprites = [
  {"sk":"#deb291","hr":"#362b30","hs":["short"],"top":"#535d7e","bot":"#31364c","pc":"#a4c8ed",atlas:conorAtlas},
  {"sk":"#67543d","hr":"#39472f","hs":["branches"],"top":"#5c4d37","bot":"#3d402d","eye":"#f9cf6c","pc":"#d3cf77","big":1,atlas:monsterAtlas},
  {"sk":"#e3b8a6","hr":"#bdc2d2","hs":["long"],"top":"#6f4974","bot":"#3d344e","pc":"#d6b9e6",atlas:grandmaAtlas},
  {"sk":"#c18d73","hr":"#492f32","hs":["long"],"top":"#3d5868","bot":"#313849","pc":"#b8e3de",atlas:lilyAtlas},
  {"sk":"#e6b99e","hr":"#b48358","hs":["short"],"top":"#283448","bot":"#282733","pc":"#a3b0eb",atlas:harryAtlas},
  {"sk":"#d9ac8d","hr":"#422b26","hs":["short"],"top":"#92745b","bot":"#49434a","acc":["beard"],"bd":"#432e2d","pc":"#ffd2af",atlas:dadAtlas},
  {"sk":"#dcb49e","hr":"#32262c","hs":["long"],"top":"#2b5d63","bot":"#333749","acc":["glasses"],"pc":"#97d3d2",atlas:kwanAtlas},
  {"sk":"#d3a385","hr":"#644638","hs":["curly"],"top":"#663e52","bot":"#4a3b42","pc":"#d3a5bb",atlas:marlAtlas},
  {"sk":"#dcae93","hr":"#a88753","hs":["short","circlet"],"top":"#344f81","bot":"#303b5d","pc":"#cbd4ff",atlas:princeAtlas},
  {"sk":"#eab9ab","hr":"#574050","hs":["long","circlet"],"top":"#74374d","bot":"#582d43","pc":"#ffc1dc","dress":1,atlas:queenAtlas},
  {"sk":"#d19d79","hr":"#53302a","hs":["long"],"top":"#934e42","bot":"#73534b","pc":"#ffd3a6","dress":1,atlas:daughterAtlas},
  {"sk":"#d4a789","hr":"#beb6a9","hs":["wild"],"top":"#8f653d","bot":"#5c4635","acc":["beard"],"bd":"#bbb3a7","pc":"#eed18e",atlas:apothecaryAtlas},
  {"sk":"#d5ad96","hr":"#6b574e","hs":["short"],"top":"#36343d","bot":"#2b2933","pc":"#d9dee9",atlas:parsonAtlas},
  {"sk":"#a3b9be","hr":"#688388","hs":["long"],"top":"#58747b","bot":"#40535f","eye":"#e4ffff","pc":"#a4fbf4","opacity":0.88,atlas:invisibleAtlas},
  {"sk":"#9d674f","hr":"#322932","hs":["curly"],"top":"#3d516d","bot":"#36384d","pc":"#a9c2f8",atlas:antonAtlas},
  {"sk":"#dca889","hr":"#694633","hs":["short"],"top":"#3c534e","bot":"#343945","pc":"#a9cdba",atlas:sullyAtlas}
];
