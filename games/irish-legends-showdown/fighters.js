// The roster follows the names and versions used in the 6LVA lesson boards.
// Values are game ratings. Portrait files are numbered in the same order.
const roster = [
  ["Fionn", "Fionn mac Cumhaill", "The Salmon and the Causeway", 112, 92, 92, 66, 4, "Gift of Knowledge", "Gains the salmon’s knowledge and later builds a bridge of stones."],
  ["Finegas", "Poet of the River Boyne", "The Salmon of Knowledge", 88, 68, 44, 95, 2, "Seven-Year Watch", "Waits seven years to catch the Salmon of Knowledge."],
  ["Salmon of Knowledge", "Enchanted fish", "The Salmon of Knowledge", 86, 99, 37, 77, 2, "River Wisdom", "The first person to taste this fish gains its knowledge."],
  ["Setanta", "Later called Cú Chulainn", "Setanta and the Hound", 106, 38, 98, 85, 3, "Hurley Shot", "Uses his hurling ball to defend himself and offers to guard Culann’s house."],
  ["Culann’s Hound", "Guardian at the gate", "Setanta and the Hound", 101, 26, 96, 56, 2, "Gatekeeper’s Leap", "The huge hound guards the blacksmith’s house at night."],
  ["Culann", "The blacksmith", "Setanta and the Hound", 94, 32, 84, 73, 1, "Hammer and Anvil", "The blacksmith relies on his hound to protect the house."],
  ["Oonagh", "The giant’s clever wife", "The Giant’s Causeway", 92, 36, 42, 100, 3, "The Cradle Trick", "Uses a disguise and a cradle to turn Benandonner’s size against him."],
  ["Benandonner", "Giant from Scotland", "The Giant’s Causeway", 118, 41, 100, 54, 4, "Bridge Breaker", "Towers over Fionn and breaks the stone bridge as he flees."],
  ["Lir", "Father of the four swans", "The Children of Lir", 96, 43, 77, 84, 2, "Song at the Lake", "Recognises his children after they are changed and returns to listen by the lake."],
  ["Aoife", "The children’s stepmother", "The Children of Lir", 106, 100, 53, 88, 4, "Swan Spell", "Casts the spell that turns Lir’s four children into swans."],
  ["Fionnuala", "Lir’s daughter", "The Children of Lir", 88, 81, 62, 87, 2, "Voice Across the Water", "Keeps her human voice after becoming a swan."],
  ["Aed", "One of Lir’s sons", "The Children of Lir", 84, 77, 64, 76, 1, "Wings in the Storm", "Endures the spell alongside his brothers and sister."],
  ["Oisín", "Fionn’s son", "Oisín in Tír na nÓg", 103, 47, 91, 68, 3, "White-Horse Charge", "Rides across the sea to the Land of Youth and later tries to help men with a stone."],
  ["Niamh", "From the Land of Youth", "Oisín in Tír na nÓg", 106, 98, 52, 91, 4, "Across the Sea", "Rides a horse that can gallop across water and warns Oisín about the ground."],
  ["The Leprechaun", "Keeper of the gold", "Magical creatures", 83, 71, 33, 99, 2, "Red Ribbon Riddle", "Covers every bush with a ribbon so Seán cannot tell them apart."],
  ["The Selkie", "Between land and sea", "Magical creatures", 90, 91, 65, 79, 2, "Seal-Skin Shift", "Can return to her seal form and swim home once she has her skin."]
];

export const fighters = roster.map(([name,sub,grp,hp,magic,strength,clever,,move,txt],i)=>({
  i,name,sub,grp,hp,magic,strength,clever,move,txt,img:"img/c"+String(i+1).padStart(2,"0")+".webp"
}));
export const costs = roster.map(row=>row[7]);
export const groups = [...new Set(fighters.map(fighter=>fighter.grp))].filter(group=>group!=="The Salmon and the Causeway");

export const sprites = [
  {sk:"#e9b285",hr:"#a24e28",hs:["short"],top:"#386953",bot:"#314639",acc:["beard"],bd:"#a24e28",pc:"#ffe0a0",big:1},
  {sk:"#e7b68e",hr:"#dfd9c5",hs:["long"],top:"#7b553c",bot:"#4b3b39",acc:["beard"],bd:"#ddd7c6",pc:"#d6efdf"},
  {form:"fish",top:"#6b9ebe",bot:"#37677b",pc:"#bdf5fc"},
  {sk:"#efc3a0",hr:"#362422",hs:["short"],top:"#296983",bot:"#294c49",pc:"#d4f6fa"},
  {form:"hound",top:"#4b4954",bot:"#343541",pc:"#deaa69"},
  {sk:"#d6a07b",hr:"#412b24",hs:["short"],top:"#59777d",bot:"#414654",acc:["beard"],bd:"#492822",vest:"#38374a",pc:"#fce083",big:1},
  {sk:"#eac2a3",hr:"#7d4a42",hs:["long"],top:"#904355",bot:"#79384c",dress:1,pc:"#eed1ac"},
  {sk:"#e1ad83",hr:"#623c2c",hs:["wild"],top:"#933e2b",bot:"#5c4033",acc:["beard"],bd:"#603a2d",pc:"#ffaf60",big:1},
  {sk:"#e1ae84",hr:"#a79f90",hs:["short","hat"],hat:"#d1aa58",top:"#35566d",bot:"#334344",acc:["beard"],bd:"#a59b8e",pc:"#f5d99e"},
  {sk:"#dcb2a2",hr:"#322138",hs:["long"],top:"#663867",bot:"#492749",dress:1,pc:"#d5b4ff"},
  {form:"swan",top:"#fffbf0",bot:"#ce8547",pc:"#93dbbd"},
  {form:"swan",top:"#eeedf4",bot:"#dc8245",pc:"#86cbe8"},
  {sk:"#e9ba97",hr:"#45312e",hs:["short"],top:"#386f93",bot:"#46595e",pc:"#b1edf5"},
  {sk:"#ffcf9d",hr:"#e9a84d",hs:["long"],top:"#3d8075",bot:"#34756f",dress:1,pc:"#fff0a0"},
  {sk:"#edbb93",hr:"#aa572d",hs:["hat"],hat:"#41794a",top:"#44764f",bot:"#304b3d",acc:["beard"],bd:"#ad562c",pc:"#ffe47f"},
  {form:"seal",top:"#758698",bot:"#546170",pc:"#a7eff8"}
];
