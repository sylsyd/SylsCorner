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

export const fighters = roster.map(([name,sub,grp,hp,power,anger,intelligence,,move,txt],i)=>({
  i,name,sub,grp,hp,power,anger,intelligence,move,txt,img:"img/c"+String(i+1).padStart(2,"0")+".webp"
}));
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

export const sprites = [
  {"sk":"#deb291","hr":"#362b30","hs":["short"],"top":"#535d7e","bot":"#31364c","pc":"#a4c8ed",atlas:conorAtlas},
  {"sk":"#67543d","hr":"#39472f","hs":["branches"],"top":"#5c4d37","bot":"#3d402d","eye":"#f9cf6c","pc":"#d3cf77","big":1},
  {"sk":"#e3b8a6","hr":"#bdc2d2","hs":["long"],"top":"#6f4974","bot":"#3d344e","pc":"#d6b9e6"},
  {"sk":"#c18d73","hr":"#492f32","hs":["long"],"top":"#3d5868","bot":"#313849","pc":"#b8e3de"},
  {"sk":"#e6b99e","hr":"#b48358","hs":["short"],"top":"#283448","bot":"#282733","pc":"#a3b0eb"},
  {"sk":"#d9ac8d","hr":"#422b26","hs":["short"],"top":"#92745b","bot":"#49434a","acc":["beard"],"bd":"#432e2d","pc":"#ffd2af"},
  {"sk":"#dcb49e","hr":"#32262c","hs":["long"],"top":"#2b5d63","bot":"#333749","acc":["glasses"],"pc":"#97d3d2"},
  {"sk":"#d3a385","hr":"#644638","hs":["curly"],"top":"#663e52","bot":"#4a3b42","pc":"#d3a5bb"},
  {"sk":"#dcae93","hr":"#a88753","hs":["short","circlet"],"top":"#344f81","bot":"#303b5d","pc":"#cbd4ff"},
  {"sk":"#eab9ab","hr":"#574050","hs":["long","circlet"],"top":"#74374d","bot":"#582d43","pc":"#ffc1dc","dress":1},
  {"sk":"#d19d79","hr":"#53302a","hs":["long"],"top":"#934e42","bot":"#73534b","pc":"#ffd3a6","dress":1},
  {"sk":"#d4a789","hr":"#beb6a9","hs":["wild"],"top":"#8f653d","bot":"#5c4635","acc":["beard"],"bd":"#bbb3a7","pc":"#eed18e"},
  {"sk":"#d5ad96","hr":"#6b574e","hs":["short"],"top":"#36343d","bot":"#2b2933","pc":"#d9dee9"},
  {"sk":"#a3b9be","hr":"#688388","hs":["long"],"top":"#58747b","bot":"#40535f","eye":"#e4ffff","pc":"#a4fbf4","opacity":0.68},
  {"sk":"#9d674f","hr":"#322932","hs":["curly"],"top":"#3d516d","bot":"#36384d","pc":"#a9c2f8"},
  {"sk":"#dca889","hr":"#694633","hs":["short"],"top":"#3c534e","bot":"#343945","pc":"#a9cdba"}
];
