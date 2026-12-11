// Challenge cards for Holes Showdown. The first answer is correct; the game shuffles all options.
const CHALLENGE_QUESTIONS = [
  {
    "k": "Connections",
    "q": "Why does Sachar introduce the yellow-spotted lizard long before the suitcase scene?",
    "a": [
      "Its danger is established well before the boys have to survive among the lizards.",
      "Its habitat reveals the exact location of the buried suitcase.",
      "Its appearance explains why the Warden wears venom in her nail polish.",
      "Its markings help Zero identify the animal that killed Sam."
    ],
    "why": "Chapters 8 and 45. Knowing what a bite can do makes the boys’ time in the hole tense before the onion connection is explained."
  },
  {
    "k": "Evidence",
    "q": "Which comparison first makes the Warden’s official reason for digging hard to believe?",
    "a": [
      "The fish fossil earns no reward, but the gold tube prompts a search around one hole.",
      "Stanley needs longer to dig his first hole than experienced campers do.",
      "The boys start digging in the morning, but their water runs low in the afternoon.",
      "X-Ray asks for Stanley’s next find, but offers no help with Stanley’s hole."
    ],
    "why": "Chapters 10 and 13–15. The adult response changes when the object could point to a specific buried find."
  },
  {
    "k": "Inference",
    "q": "Why is Stanley’s advice to X-Ray about waiting until morning more important than it first seems?",
    "a": [
      "It makes X-Ray’s reward bigger and means the Warden searches the wrong ground.",
      "It gives Stanley time to identify the initials before the Warden sees the tube.",
      "It prevents the counsellors from noticing that the tube came from the lakebed.",
      "It makes X-Ray owe Stanley a favour that he later repays during the escape."
    ],
    "why": "Chapters 13–15. A full day off helps X-Ray, while claiming the tube at his own hole misdirects the search."
  },
  {
    "k": "Writer’s craft",
    "q": "What does the contrast between Stanley’s letter home and his time at camp allow the reader to see?",
    "a": [
      "Stanley makes camp sound pleasant because he wants to protect his mother from worrying.",
      "Stanley uses the letter to make his mother suspect that the Warden is hiding something.",
      "Stanley describes digging as fun because he has started believing the camp’s promises.",
      "Stanley invents a holiday so he can persuade his mother to bring him home early."
    ],
    "why": "Chapter 9. The reader knows how exhausting camp is and can recognise the care behind Stanley’s cheerful account."
  },
  {
    "k": "Connections",
    "q": "How does the story of Sam’s boat help the reader interpret Zero’s discovery under the overturned boat?",
    "a": [
      "The name links the boat to old Green Lake and makes the jars a clue to the past.",
      "The name confirms that the boat was where Kate hid the suitcase.",
      "The name shows that Zero already knew Sam’s story before he reached the boat.",
      "The name establishes that Sam was the one who preserved the peaches."
    ],
    "why": "Chapters 25–26 and 34–35. Mary Lou links the wreck to the old lake, and the jars recall Katherine’s preserved peaches."
  },
  {
    "k": "Evidence",
    "q": "Which two moments best show the Warden using records to conceal harm?",
    "a": [
      "She orders Zero’s file removed, and later the camp cannot show why it is holding him.",
      "She lets X-Ray keep his nickname, and later insists on reading the suitcase label.",
      "She gives Stanley a day off, and later denies that he ever stopped digging.",
      "She questions Mr Sir about the seeds, and later asks him to give the lawyer his report."
    ],
    "why": "Chapters 31 and 48. Removing the records makes the disappearance easier to hide, then undermines the camp’s reason for keeping Zero."
  },
  {
    "k": "Inference",
    "q": "Why is it misleading to say that Zero ‘only helps Stanley dig’ in their partnership?",
    "a": [
      "Zero brings strength and practical judgement, while Stanley helps him learn to read.",
      "Zero plans the escape on his own, while Stanley supplies only the shovel.",
      "Zero discovers the treasure alone, while Stanley keeps watch at their campsite.",
      "Zero does most of the reading, while Stanley does the hardest digging."
    ],
    "why": "Chapters 22 and 38–43. The boys bring different skills to the partnership, including Zero’s work to make the water hole usable."
  },
  {
    "k": "Writer’s craft",
    "q": "Why let the reader learn about Sam and Katherine after Stanley finds the gold tube?",
    "a": [
      "An object that first looks like buried rubbish becomes evidence linking two stories.",
      "The flashback lets the reader see Kate plant a clue that Stanley will later follow.",
      "The flashback settles the ownership of the suitcase before it enters the story.",
      "The delay makes the reader suspect that Stanley already knows where the loot is."
    ],
    "why": "Chapters 13 and 22–28. The lipstick tube takes on significance when the story behind Kate and old Green Lake develops."
  },
  {
    "k": "Connections",
    "q": "Which action on Big Thumb most directly echoes the promise Elya failed to keep?",
    "a": [
      "Stanley carries a Zeroni up a mountain and later sings the family song to him.",
      "Stanley shares with Zero the onions that grow beside a source of water.",
      "Zero offers to complete Stanley’s digging in return for lessons.",
      "Zero tells Stanley that he took the shoes that caused Stanley’s conviction."
    ],
    "why": "Chapters 7, 38 and 39. The same pattern returns as Stanley carries Hector Zeroni and sings to him on the mountain."
  },
  {
    "k": "Evidence",
    "q": "Which detail gives the strongest reason to doubt that the Warden owns the case found in the hole?",
    "a": [
      "Zero sees Stanley Yelnats written on it after she claims it was taken from her cabin.",
      "The case was buried beneath a spot where Stanley had previously found the tube.",
      "Ms Morengo reaches camp before the Warden is able to open the case.",
      "Yellow-spotted lizards crawl over the case and stop the Warden from taking it."
    ],
    "why": "Chapter 47. The name is direct evidence against her story. The other details explain where it was or why she could not seize it."
  },
  {
    "k": "Inference",
    "q": "What does Stanley’s decision to pour away the water Mr Sir finally gives him suggest?",
    "a": [
      "He now distrusts a gesture he would ordinarily welcome because Mr Sir has used water to punish him.",
      "He realises that sharing his canteen with Zero is the only way to protect their agreement.",
      "He decides the best way to survive is to get used to having no water.",
      "He wants to show Mr Sir that the Warden’s authority can no longer frighten him."
    ],
    "why": "Chapters 24 and 27. Mr Sir first withholds water, then gives Stanley reason to wonder what else he might do."
  },
  {
    "k": "Writer’s craft",
    "q": "Why show Elya raising and carrying the pig repeatedly before the climb with Zero?",
    "a": [
      "It prepares us to see growing strength as well as the return of an old promise.",
      "It establishes that Madame Zeroni taught Stanley’s family how to find onions.",
      "It explains how Kate learned that treasure could be hidden near a mountain.",
      "It implies that carrying Zero is a task Stanley knowingly planned as a child."
    ],
    "why": "Chapters 7 and 38. Both journeys combine a growing physical capacity with the act of carrying someone uphill."
  },
  {
    "k": "Connections",
    "q": "What is the strongest link between the old Green Lake sheriff and the modern Warden?",
    "a": [
      "Both use public authority to protect their own interests rather than people in their care.",
      "Both quietly help someone leave the lake when powerful townspeople pursue them.",
      "Both try to enforce laws that the people around them openly refuse to tolerate.",
      "Both place the protection of the town or camp above their own personal ambitions."
    ],
    "why": "Chapters 26 and 31. The sheriff refuses meaningful help to Katherine, and the Warden tries to conceal what happened to Zero."
  },
  {
    "k": "Evidence",
    "q": "Which early piece of evidence best explains why Stanley thinks of Big Thumb as a refuge?",
    "a": [
      "His great-grandfather said he survived after finding refuge on God’s thumb.",
      "A boy at camp tells him that the mountains hide a spring beyond the lakebed.",
      "His mother’s letter describes a rock that resembles a fist in her hometown.",
      "The Warden says that Kate buried her loot near the only source of water."
    ],
    "why": "Chapters 21, 29 and 35–37. A family story gives Stanley a reason to head towards the unusual rock, though he has no guarantee of water."
  },
  {
    "k": "Inference",
    "q": "Why does Mr Pendanski’s treatment of Zero make his speech about everyone’s future ring hollow?",
    "a": [
      "He talks about potential while treating Zero’s abilities as already decided.",
      "He asks for plans for life after camp but has no information about jobs outside it.",
      "He promises all of the boys extra lessons but withdraws the offer when Zero objects.",
      "He insists the other boys should follow Zero’s example while refusing to teach them."
    ],
    "why": "Chapters 12 and 30. His speeches suggest that boys can change, but he repeatedly belittles Zero and reduces him to digging."
  },
  {
    "k": "Writer’s craft",
    "q": "What does the nickname ‘Caveman’ do in Stanley’s early camp scenes?",
    "a": [
      "It marks his entry into Group D and shows that the group controls how others are known.",
      "It immediately gives him a position of authority equal to X-Ray’s.",
      "It shows that the adults are beginning to distinguish him from the other boys.",
      "It makes clear that his family’s surname no longer matters to the plot."
    ],
    "why": "Chapters 5 and 9. The boys maintain their own naming system, and Stanley gradually realises how they have named him."
  },
  {
    "k": "Connections",
    "q": "Why is Zero able to challenge the Warden’s story in a way he could not have done at the start?",
    "a": [
      "He can recognise the name on the suitcase because he has been learning to read.",
      "He knows the Warden’s family history because Stanley told him about the Walkers.",
      "He has discovered the original records that prove which boy owns the suitcase.",
      "He has heard an adult witness explain who buried the suitcase and when."
    ],
    "why": "Chapters 22 and 47. Learning to read becomes materially important when Zero identifies the name."
  },
  {
    "k": "Evidence",
    "q": "Which detail best shows that refusing to search for Zero is a choice made by the adults?",
    "a": [
      "They assume nobody will ask for him, so the Warden tells Pendanski to remove his records.",
      "They know he has a map of the lake and believe he will reach the road by dark.",
      "They discover that he has already taken enough water to survive the trip.",
      "They have told Stanley to follow him with supplies while they guard the camp."
    ],
    "why": "Chapter 31. The adults’ conversation focuses on avoiding consequences for the camp."
  },
  {
    "k": "Inference",
    "q": "What makes Stanley’s eventual response to Zero’s confession a change in perspective?",
    "a": [
      "He recognises how the accident that sent him to camp also led to their friendship.",
      "He decides that Zero knew the shoes’ value and had planned the theft for weeks.",
      "He concludes that the judge understood what happened but sentenced him anyway.",
      "He asks Zero to return the shoes to prove that their friendship can survive."
    ],
    "why": "Chapters 6, 39 and 41. Knowing how the shoes reached him complicates what he previously thought of as simple bad luck."
  },
  {
    "k": "Writer’s craft",
    "q": "How does the different timing of the two versions of the trainers story change the reader’s judgement?",
    "a": [
      "We first see an unbelievable accident, then learn how an ordinary action could have led to it.",
      "We first learn why Zero wanted the shoes, then discover that Stanley misreads his motives.",
      "We first watch the judge dismiss Zero’s confession, then learn that Stanley was never charged.",
      "We first see Stanley looking for the shoes, then learn that Clyde intended to give them away."
    ],
    "why": "Chapters 6 and 39–41. The later account supplies a causal sequence for the event that originally appeared inexplicable."
  },
  {
    "k": "Connections",
    "q": "What is the strongest link between the schoolhouse repairs and the camp’s digging?",
    "a": [
      "Both are forms of labour, but Sam uses his work to help while the Warden uses it to exploit.",
      "Both are jobs undertaken to hide from officials what is happening at the lake.",
      "Both are exchanges in which the worker chooses a fair reward before doing the job.",
      "Both are public works that restore something the town needs after a long drought."
    ],
    "why": "Chapters 14–15, 25 and 44–47. Putting the two kinds of work side by side makes their different purposes clear."
  },
  {
    "k": "Evidence",
    "q": "Which event is the clearest evidence that Zero’s knowledge is practical as well as academic?",
    "a": [
      "On Big Thumb he deepens the muddy water hole and puts stones in its bottom.",
      "At camp he knows his real name and eventually tells Stanley what it is.",
      "At the overturned boat he knows the nickname he has given the preserved food.",
      "At the final hole he can recognise Stanley’s name written on the case."
    ],
    "why": "Chapter 42. The altered water hole shows Zero solving a physical problem that matters to both boys."
  },
  {
    "k": "Inference",
    "q": "Why does Stanley’s choice to carry Zero matter even if a reader doubts the curse?",
    "a": [
      "It shows Stanley taking responsibility for another person at real cost to himself.",
      "It shows Stanley has calculated exactly how to make his family lucky again.",
      "It proves he believes the hill has enough treasure to make the risk worthwhile.",
      "It proves that Zero knew where the water was and could guide him there."
    ],
    "why": "Chapters 37–39. The choice is an act of loyalty whether the reader treats the family pattern as fate or coincidence."
  },
  {
    "k": "Writer’s craft",
    "q": "Why begin by telling readers that there is no lake at Camp Green Lake?",
    "a": [
      "It creates a question about the gap between the name and the place that the history later answers.",
      "It establishes that the narrator is unreliable because the location turns out to be a lake.",
      "It tells readers from the start that the Warden has made a false map of the camp.",
      "It settles why the camp exists before the story introduces Stanley’s sentence."
    ],
    "why": "Chapters 1, 23 and 26. The name preserves what the setting used to be, giving the later history an immediate purpose."
  },
  {
    "k": "Connections",
    "q": "What do Sam’s work with onions and the boys’ time in the final hole have in common?",
    "a": [
      "A part of old Green Lake that seemed incidental becomes crucial to the boys’ survival.",
      "Both scenes show Sam rescuing the boys from the adult authorities at the lake.",
      "Both scenes offer the same direct proof that the yellow-spotted lizards carry venom.",
      "The onions tell the boys where Kate’s treasure was buried before the lake dried up."
    ],
    "why": "Chapters 25, 40 and 49. Sam’s onions belong to the older story and later explain why the lizards leave the boys alone."
  },
  {
    "k": "Evidence",
    "q": "Which pair best supports the claim that procedure at the camp serves the Warden rather than the boys?",
    "a": [
      "The camp measures each hole precisely and then orders extra digging near the reported find.",
      "The boys rest after meals and use the same shovels to dig their daily holes.",
      "Zero works out a reading lesson with Stanley, and X-Ray names a new member of the group.",
      "Stanley writes letters home and the campers report unusual things they uncover."
    ],
    "why": "Chapters 4 and 14–15. The change of routine after the gold tube shows how quickly the official rules bend to the Warden’s search."
  },
  {
    "k": "Inference",
    "q": "Why is the boys’ agreement about digging and lessons especially threatening to the camp’s authority?",
    "a": [
      "They decide what counts as useful learning and fair exchange for themselves.",
      "They can use the timetable to claim a larger share of scarce drinking water.",
      "They are able to stop the other boys from telling the staff where they dig.",
      "They can hide the real reason for digging from the Warden and X-Ray."
    ],
    "why": "Chapters 22 and 30. The agreement values Zero’s wish to learn over the camp’s insistence on digging."
  },
  {
    "k": "Writer’s craft",
    "q": "What is the effect of giving the Warden a story about digging holes as a child?",
    "a": [
      "It connects her present obsession to a family history, complicating the official story of the camp.",
      "It explains why she admires Stanley’s attempt to find and rescue Zero.",
      "It marks her as an eyewitness to Sam’s death and the start of the drought.",
      "It establishes that she had already held Stanley’s case before the boys found it."
    ],
    "why": "Chapters 28 and 44–45. The search is inherited, which helps explain why the Warden has organised the camp around it."
  },
  {
    "k": "Connections",
    "q": "Why is the case carrying the same name as Stanley’s more than a coincidence in the plot?",
    "a": [
      "The family’s repeated name turns the past robbery into evidence that helps Stanley now.",
      "The name tells the boys that the Warden is a distant relative of Stanley’s father.",
      "The name allows the Attorney General to prove who originally took the shoes.",
      "The name reveals that Kate chose Stanley because she knew about Madame Zeroni’s curse."
    ],
    "why": "Chapters 3, 21, 47 and 50. A family naming habit links the lost property and Stanley’s ability to claim it."
  },
  {
    "k": "Evidence",
    "q": "Which comparison most clearly shows that social labels are unreliable guides to character?",
    "a": [
      "The camp treats Zero as unintelligent, though he learns to read and helps the boys survive.",
      "The campers use nicknames, though they can still remember some of their real names.",
      "Mr Sir is a supervisor, though he has given up smoking and eats sunflower seeds.",
      "Kate becomes an outlaw, though the law punishes her for robbing other people."
    ],
    "why": "Chapters 12, 22, 27, 42 and 47. Zero’s learning and actions show how little the camp’s judgement accounts for."
  },
  {
    "k": "Inference",
    "q": "Why does going back to dig one more hole differ from all their earlier digging?",
    "a": [
      "The boys decide for themselves why, where and with whom to dig.",
      "The boys finally agree that digging was designed to make them stronger.",
      "The boys dig in a new place because the original site has been filled in.",
      "The boys have the Warden’s permission and expect to receive a fair reward."
    ],
    "why": "Chapters 42 and 44. Their final dig puts a skill imposed on them at camp to work on their own terms."
  },
  {
    "k": "Writer’s craft",
    "q": "Why does the distant storm matter before Stanley can reach Big Thumb?",
    "a": [
      "Lightning briefly shows him a possible refuge while the storm offers the camp no relief.",
      "The rain reveals a path across the lakebed and makes it possible to follow Zero’s tracks.",
      "Thunder distracts the Warden while Stanley uncovers the real owner of the gold tube.",
      "The storm frees the boys from digging because the lake starts filling again."
    ],
    "why": "Chapter 29. The storm frustrates the boys but gives Stanley a glimpse of the thumb-shaped rock."
  },
  {
    "k": "Connections",
    "q": "What makes the lawyer’s arrival and Zero’s discovery of the name complementary?",
    "a": [
      "The lawyer challenges Stanley’s detention, while Zero supplies evidence about the suitcase.",
      "The lawyer proves whose suitcase it is, while Zero can confirm who took the trainers.",
      "The lawyer explains the lizards’ behaviour, while Zero explains how the case came to be buried.",
      "The lawyer finds the camp’s records, while Zero shows how the records were destroyed."
    ],
    "why": "Chapters 46–48. The grown-ups bring legal authority, while the boys have knowledge that changes the situation on the ground."
  },
  {
    "k": "Evidence",
    "q": "Which earlier object best helps the reader infer what ‘Sploosh’ might be?",
    "a": [
      "Katherine’s preserved peaches, which Sam receives in jars in return for his work.",
      "The onions Sam sells as remedies to the townspeople.",
      "The bag of sunflower seeds that Magnet takes from Mr Sir.",
      "The greasy lipstick tube Stanley finds while digging."
    ],
    "why": "Chapters 23, 25 and 35. The jars and their contents echo the peaches in the old Green Lake story."
  },
  {
    "k": "Inference",
    "q": "Why is it worth noticing that the treasure’s documents matter more than its jewels?",
    "a": [
      "The pay-off overturns expectations about what a buried hoard would be worth.",
      "It shows that Kate buried her official school records in order to protect her pupils.",
      "It establishes that the Warden wanted evidence of her family’s ownership of the lake.",
      "It shows why the boys can only leave camp after signing documents for the lawyer."
    ],
    "why": "Chapter 50. The most valuable items are investments and documents, an unexpected payoff for a long hunt for treasure."
  },
  {
    "k": "Writer’s craft",
    "q": "How does Sachar make the moment with the lizards suspenseful even though the boys barely move?",
    "a": [
      "He contrasts the boys’ stillness with the lizards’ movement and the adults waiting for them to be bitten.",
      "He withholds all information about where the lizards are until the lawyer points them out.",
      "He makes the scene a chase by having the lizards run after the boys as they flee.",
      "He ends the danger as soon as the suitcase’s name has been read aloud."
    ],
    "why": "Chapters 45–47. The tension comes from the danger of any movement and the adults waiting on the surface."
  },
  {
    "k": "Connections",
    "q": "What changes in the meaning of ‘holes’ between the camp’s first routine and the final dig?",
    "a": [
      "Holes begin as punishment and concealment, then one becomes a means of revealing the past.",
      "Holes begin as a search for a new source of water and end as a tribute to the camp’s work.",
      "Holes begin as a way to hide Kate’s loot and end as a way to hide the Warden’s records.",
      "Holes begin as a test of friendship and end as a punishment Stanley chooses for himself."
    ],
    "why": "Chapters 2, 4 and 44–47. The same digging that hides the camp’s purpose finally brings the buried evidence to light."
  },
  {
    "k": "Evidence",
    "q": "Which example most strongly supports the idea that the story can be read as both fate and cause-and-effect?",
    "a": [
      "The boys echo an old promise on the mountain, and the onions give a practical reason they survive later.",
      "The shoes fall on Stanley, and the judge offers him a choice between camp and jail.",
      "The Warden knows lizards are dangerous, and a lawyer can insist Stanley be released.",
      "The camp gives X-Ray a reward, and X-Ray chooses to let Stanley keep his own nickname."
    ],
    "why": "Chapters 7, 38–39 and 49. The family pattern invites a reading about the curse, while the onions explain a specific result through ordinary cause and effect."
  },
  {
    "k": "Inference",
    "q": "Why is the detail about the rain returning at the end open to more than one reading?",
    "a": [
      "It can mark the end of the old injustice symbolically without proving a supernatural cause.",
      "It proves that the lake dried up only because the Warden’s family was digging there.",
      "It shows that Sam’s onions caused the drought and stopped growing when the curse broke.",
      "It establishes that old Green Lake returns immediately and the camp becomes a town again."
    ],
    "why": "Chapters 26 and 49. The timing echoes the old story about the drought and allows a symbolic or supernatural interpretation."
  },
  {
    "k": "Writer’s craft",
    "q": "Why does the novel postpone the fuller account of Zero’s life outside camp?",
    "a": [
      "Later details invite readers to reconsider the quick judgements of him they heard at camp.",
      "Knowing Zero’s past too early would reveal where the Warden hid the suitcase.",
      "Zero’s family story is included chiefly to prove that the camp had complete information.",
      "The delay lets the narrator conceal that Zero has been working for the camp all along."
    ],
    "why": "Chapters 12, 41, 43 and 50. As Zero’s experience comes into view, the reader can recognise the distance between him and the staff’s assumptions."
  }
];
