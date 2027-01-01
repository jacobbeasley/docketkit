import type { MbeQuestion } from './barExamMbe.dataset';

/**
 * Expanded MBE Question Bank — Criminal Law & Procedure (21) and Evidence (21).
 * Clean-room, black-letter multiple-choice questions (CRIM-08..CRIM-28, EV-08..EV-28).
 */
export const MBE_EXPANDED_CRIM_EVID: MbeQuestion[] = [
  // ===================== CRIMINAL LAW & PROCEDURE (21) =====================
  {
    id: 'CRIM-08',
    subject: 'Criminal Law & Procedure',
    topic: 'Actus Reus & Omission — Legal Duty to Act',
    factPattern:
      'While jogging along a public pier, Bystander sees an unrelated swimmer thrashing in the water and crying for help. A life preserver hangs within arm’s reach, and Bystander could easily toss it without any personal risk. Bystander dislikes getting involved, keeps jogging, and the swimmer drowns. Bystander is not a lifeguard, had no relationship with the swimmer, and did not cause the swimmer’s peril. Can Bystander be convicted of involuntary manslaughter based on his failure to act?',
    choices: {
      A: 'No, because criminal liability for an omission requires an affirmative legal duty to act (arising from statute, contract, special relationship, voluntary assumption of care, or creation of peril), and a stranger owes no general legal duty to rescue.',
      B: 'Yes, because tossing the life preserver posed zero risk to Bystander, making his refusal criminally negligent.',
      C: 'Yes, because every person has a common-law duty to render easy emergency assistance to prevent death.',
      D: 'No, solely because Bystander did not intend for the swimmer to drown.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'Criminal liability for an omission requires a recognized legal duty to act (statute, contract, status relationship, voluntary assumption of care, or defendant’s creation of peril).'
  },
  {
    id: 'CRIM-09',
    subject: 'Criminal Law & Procedure',
    topic: 'Mens Rea — Model Penal Code Purposely vs. Knowingly',
    factPattern:
      'To collect insurance proceeds on a shipment of rare art, Defendant places a time bomb inside a cargo crate loaded onto a commercial passenger airplane. Defendant sincerely hopes the passengers survive, but he is aware that the mid-air explosion is practically certain to kill everyone aboard. The bomb detonates and kills all passengers. Under the Model Penal Code mens rea hierarchy, what mental state did Defendant have as to the passengers’ deaths?',
    choices: {
      A: 'Purposely, because he intentionally planted the bomb.',
      B: 'Recklessly, because he merely disregarded a substantial risk while hoping no one would die.',
      C: 'Knowingly, because although causing death was not his conscious object (purposely), he was aware that death was practically certain to result from his conduct.',
      D: 'Negligently, because a reasonable person would have foreseen the fatal risk.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'MPC § 2.02(2)(a)–(b): "purposely" requires a conscious object to cause the result; "knowingly" requires awareness that the result is practically certain to follow.'
  },
  {
    id: 'CRIM-10',
    subject: 'Criminal Law & Procedure',
    topic: 'Homicide — Transferred Intent',
    factPattern:
      'Intending to kill his business rival, Defendant aims a pistol at the rival on a crowded sidewalk and fires. The bullet misses the rival completely and fatally strikes an innocent pedestrian standing nearby. Defendant had no ill will toward the pedestrian and did not even see him. Is Defendant guilty of the murder of the pedestrian?',
    choices: {
      A: 'No, because Defendant lacked malice aforethought directed toward the pedestrian.',
      B: 'No, Defendant is guilty only of involuntary manslaughter as to the pedestrian because the killing was accidental.',
      C: 'Yes, but only if the prosecution proves Defendant acted with premeditation toward the pedestrian.',
      D: 'Yes, because under the doctrine of transferred intent, Defendant’s intent to kill the rival transfers to the unintended victim who was actually killed.'
    },
    correctAnswer: 'D',
    ruleBasis:
      'Transferred intent: when a defendant acts with intent to kill Victim A and inadvertently kills Victim B, the intent to kill transfers to establish murder of Victim B.'
  },
  {
    id: 'CRIM-11',
    subject: 'Criminal Law & Procedure',
    topic: 'Felony Murder — Majority Agency Theory',
    factPattern:
      'Defendant and Accomplice commit an armed robbery of a jewelry store. During the holdup, the store’s licensed security guard draws his own firearm to stop the robbers and fires at Accomplice, but the guard’s bullet accidentally strikes and kills a store customer. In a jurisdiction following the majority agency theory of felony murder, is Defendant guilty of felony murder for the customer’s death?',
    choices: {
      A: 'Yes, because the customer’s death was a foreseeable proximate result of the armed robbery.',
      B: 'No, because under the majority agency theory of felony murder, a felon is liable only for deaths caused by the lethal act of a co-felon acting in furtherance of the felony, not by a resisting victim, guard, or police officer.',
      C: 'Yes, because armed robbery is an inherently dangerous felony that never merges into homicide.',
      D: 'No, solely because Accomplice was the intended target of the guard’s shot.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'Majority agency theory of felony murder requires the lethal act to be committed by a felon or co-felon; killings by third parties (police, guards, victims) do not trigger felony murder.'
  },
  {
    id: 'CRIM-12',
    subject: 'Criminal Law & Procedure',
    topic: 'Murder — Depraved-Heart (Extreme Indifference) Malice',
    factPattern:
      'To win a $500 bet, Defendant intentionally drives his SUV at 85 mph down a congested city sidewalk during lunchtime, hoping pedestrians will jump out of the way. Although Defendant does not want to hit anyone, he strikes and kills a pedestrian who cannot dive clear in time. What is the most serious homicide offense of which Defendant can properly be convicted?',
    choices: {
      A: 'Murder (depraved-heart murder), because acting with reckless and extreme indifference to an unjustifiably high risk to human life supplies malice aforethought even without an intent to kill.',
      B: 'Involuntary manslaughter only, because Defendant hoped everyone would get out of the way.',
      C: 'Voluntary manslaughter, because driving fast was an impulsive act.',
      D: 'Felony murder, because reckless driving is an enumerated predicate felony.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'Common-law murder includes depraved-heart killings where the defendant exhibits extreme indifference to the value of human life (wanton disregard of a very high risk of death).'
  },
  {
    id: 'CRIM-13',
    subject: 'Criminal Law & Procedure',
    topic: 'Involuntary Manslaughter — Criminal Negligence',
    factPattern:
      'During hunting season, Hunter sees bushes rustling right beside a clearly marked public hiking trail. Without verifying whether the movement is a deer or a person, Hunter fires his rifle into the brush and fatally shoots a hiker. Hunter did not intend to harm any person and did not consciously realize a hiker was there, though his failure to perceive the substantial, unjustifiable risk was a gross deviation from the standard of care of a reasonable person. What crime has Hunter committed?',
    choices: {
      A: 'Depraved-heart murder, because firing a rifle is inherently dangerous.',
      B: 'No crime, because mere negligence supports only civil tort liability.',
      C: 'Involuntary manslaughter, because causing death through criminal (gross) negligence—a gross deviation from reasonable care—constitutes involuntary manslaughter.',
      D: 'Voluntary manslaughter, because the shooting occurred suddenly.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'Involuntary manslaughter covers unintentional killings caused by criminal (gross) negligence, a gross deviation from the standard of care a reasonable person would exercise.'
  },
  {
    id: 'CRIM-14',
    subject: 'Criminal Law & Procedure',
    topic: 'Inchoate Offenses — Solicitation & Merger',
    factPattern:
      'Defendant offers Friend $10,000 to burn down Defendant’s competitor’s warehouse. Friend agrees, buys gasoline, and burns the warehouse to the ground that night. Prosecutors charge Defendant with both Solicitation to Commit Arson and Arson (as an accomplice). Under traditional common-law merger rules, of which offense(s) may Defendant be convicted?',
    choices: {
      A: 'Both Solicitation to Commit Arson and Arson, because solicitation never merges.',
      B: 'Solicitation to Commit Arson only, because Friend was the principal who set the fire.',
      C: 'Neither offense, because Defendant never physically entered the warehouse.',
      D: 'Arson only, because solicitation merges into the completed target offense (as well as into conspiracy or attempt to commit it).'
    },
    correctAnswer: 'D',
    ruleBasis:
      'At common law, solicitation and attempt merge into the completed substantive offense, whereas conspiracy does not merge.'
  },
  {
    id: 'CRIM-15',
    subject: 'Criminal Law & Procedure',
    topic: 'Accomplice Liability — Aid Plus Intent Requirement',
    factPattern:
      'Spectator happens to walk past an alley where two acquaintances are beating up a victim. Spectator silently dislikes the victim and quietly hopes the acquaintances hurt him, so Spectator stops to watch for a minute without saying a word, blocking anyone’s path, acting as a lookout, or offering any help. Spectator then walks away. Is Spectator guilty of battery as an accomplice?',
    choices: {
      A: 'Yes, because Spectator silently hoped the victim would be injured.',
      B: 'No, because mere presence at the scene of a crime—even with silent approval—does not establish accomplice liability absent actual assistance or encouragement given with the intent that the crime be committed.',
      C: 'Yes, because Spectator failed to intervene or call the police.',
      D: 'Yes, under Pinkerton vicarious liability.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'Accomplice liability requires (1) aiding, counseling, or encouraging the principal AND (2) intent to encourage or facilitate the commission of the offense; mere presence is insufficient.'
  },
  {
    id: 'CRIM-16',
    subject: 'Criminal Law & Procedure',
    topic: 'Defenses — Mistake of Fact (Specific Intent vs. General Intent)',
    factPattern:
      'Leaving a dimly lit restaurant, Defendant grabs a tailored wool coat from the coat rack and walks home with it. The coat actually belongs to another patron, and a quick glance at the monogrammed lining would have shown it was not Defendant’s. However, the jury finds that Defendant genuinely—though unreasonably—believed the coat was his own. Defendant is charged with larceny. Should Defendant be acquitted?',
    choices: {
      A: 'Yes, because larceny is a specific-intent crime, and any honest mistake of fact—even an unreasonable one—negates the specific intent to permanently deprive another of property.',
      B: 'No, because a mistake of fact is a defense only if the mistake is both honest and objectively reasonable.',
      C: 'No, because ignorance of ownership is treated like a mistake of law.',
      D: 'Yes, but only if Defendant returns the coat within 24 hours.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'For specific-intent crimes (like larceny), any honest mistake of fact—even an unreasonable one—is a defense if it negates the required specific intent; general-intent crimes require a reasonable mistake.'
  },
  {
    id: 'CRIM-17',
    subject: 'Criminal Law & Procedure',
    topic: 'Defenses — Voluntary vs. Involuntary Intoxication',
    factPattern:
      'Defendant voluntarily consumes ten shots of whiskey at a party and becomes severely intoxicated. While staggering outside, he gets angry at a stranger who bumps his shoulder and punches the stranger in the jaw. Defendant is charged with simple battery, a general-intent crime. Can Defendant use his voluntary intoxication as a defense to battery?',
    choices: {
      A: 'Yes, if his intoxication prevented him from knowing right from wrong.',
      B: 'Yes, because severe intoxication negates the actus reus of any crime.',
      C: 'No, because voluntary intoxication is never a defense to general-intent, malice, recklessness, or strict-liability crimes; it may negate only specific intent.',
      D: 'Yes, if the jury finds he would not have thrown the punch while sober.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'Voluntary intoxication is a defense only to specific-intent crimes when it negates the requisite specific intent; it is no defense to general-intent crimes such as battery.'
  },
  {
    id: 'CRIM-18',
    subject: 'Criminal Law & Procedure',
    topic: 'Defenses — Insanity (M’Naghten Test)',
    factPattern:
      'Suffering from severe paranoid schizophrenia, Defendant experiences a vivid delusion that his neighbor is an alien assassin sent to poison the city’s water supply. Believing he is morally and legally justified in saving the city, Defendant shoots and kills the neighbor. Psychiatric testimony establishes that Defendant knew he was pulling a trigger and killing a human body, but because of his mental disease he lacked the capacity to understand that his act was wrong. Under the M’Naghten test, is Defendant legally insane?',
    choices: {
      A: 'No, because Defendant knew the physical nature and quality of his act (shooting a gun).',
      B: 'No, because the M’Naghten test requires proving an irresistible impulse.',
      C: 'No, unless Defendant’s act was the product of a mental disease under the Durham test.',
      D: 'Yes, because under M’Naghten a defendant is legally insane if, due to a mental disease or defect, he did not know EITHER the nature and quality of the act OR that the act was wrong.'
    },
    correctAnswer: 'D',
    ruleBasis:
      'M’Naghten rule: insanity is established if, because of a mental disease or defect, the defendant did not know (1) the nature and quality of the act, or (2) that the act was wrong.'
  },
  {
    id: 'CRIM-19',
    subject: 'Criminal Law & Procedure',
    topic: 'Self-Defense — Deadly Initial Aggressor Rule',
    factPattern:
      'Angered over a parking space, Defendant pulls a hunting knife and lunges at Victim to stab him. Victim immediately draws a licensed handgun and aims it at Defendant to defend himself. Without dropping the knife or attempting to back away, Defendant pulls a concealed pistol with his free hand and fatally shoots Victim. Can Defendant successfully claim perfect self-defense?',
    choices: {
      A: 'Yes, because Defendant reasonably believed Victim was about to shoot him.',
      B: 'No, because a deadly initial aggressor forfeits the right to claim self-defense unless he first completely withdraws from the altercation and effectively communicates his withdrawal to the victim.',
      C: 'Yes, under the Castle Doctrine and Stand Your Ground rules.',
      D: 'Yes, because Victim escalated the conflict from a knife to a firearm.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'An initial aggressor who initiates a confrontation with deadly force cannot claim self-defense without first withdrawing and communicating that withdrawal to the other party.'
  },
  {
    id: 'CRIM-20',
    subject: 'Criminal Law & Procedure',
    topic: 'Defenses — Duress vs. Necessity (Intentional Murder)',
    factPattern:
      'An armed cartel enforcer holds a loaded rifle to Defendant’s head and threatens to execute Defendant on the spot unless Defendant shoots and kills an innocent bystander tied to a chair. Terrified for his own life, Defendant takes a pistol from the enforcer and fatally shoots the bystander. Charged with intentional murder, Defendant asserts the defense of duress. Under common law and the majority rule, is duress a valid defense?',
    choices: {
      A: 'No, because duress is never a defense to intentional murder.',
      B: 'Yes, because Defendant faced an imminent threat of death and had no reasonable opportunity to escape.',
      C: 'Yes, under the necessity defense because choosing one’s own life over another’s is a lesser evil.',
      D: 'Yes, provided Defendant had no prior affiliation with the cartel.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'Under common law and the overwhelming majority rule, duress is a defense to crimes committed under imminent threat of death or serious bodily harm EXCEPT intentional murder.'
  },
  {
    id: 'CRIM-21',
    subject: 'Criminal Law & Procedure',
    topic: 'Defenses — Entrapment (Subjective Predisposition Test)',
    factPattern:
      'An undercover narcotics officer approaches Defendant at a nightclub and asks to buy cocaine. Defendant initially hesitates, saying he does not know the officer, so the officer asks twice more over twenty minutes. Defendant then agrees and sells the officer two grams of cocaine. At trial, the prosecution proves Defendant had made five prior cocaine sales that same month and kept pre-packaged bags in his car. In a jurisdiction using the majority/federal subjective test, should Defendant succeed on an entrapment defense?',
    choices: {
      A: 'Yes, because the undercover officer initiated the contact and asked three times.',
      B: 'Yes, because providing an opportunity to commit a crime is per se entrapment.',
      C: 'No, because under the majority subjective test, entrapment fails when the defendant was already predisposed to commit the crime prior to government inducement.',
      D: 'No, solely because entrapment is never available in drug-distribution prosecutions.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'Majority/federal subjective entrapment test requires both (1) government inducement of the crime and (2) lack of predisposition on the part of the defendant.'
  },
  {
    id: 'CRIM-22',
    subject: 'Criminal Law & Procedure',
    topic: 'Property Crimes — Larceny vs. Embezzlement vs. False Pretenses',
    factPattern:
      'As the elected treasurer of a local charity, Defendant is entrusted with lawful possession and signatory authority over the charity’s checking account. Facing personal gambling debts, Defendant intentionally wires $25,000 from the charity’s account into her personal brokerage account and spends it on stock trades. What common-law property crime has Defendant committed?',
    choices: {
      A: 'Larceny, because she took the charity’s money without permission.',
      B: 'False pretenses, because she deceived the charity’s board of directors.',
      C: 'Larceny by trick, because she gained custody through her position of trust.',
      D: 'Embezzlement, because she fraudulently converted property that was already in her lawful possession by virtue of a position of trust.'
    },
    correctAnswer: 'D',
    ruleBasis:
      'Embezzlement is the fraudulent conversion of personal property of another by a person already in lawful possession of it (unlike larceny, which requires a trespassory taking, or false pretenses, which obtains title by fraud).'
  },
  {
    id: 'CRIM-23',
    subject: 'Criminal Law & Procedure',
    topic: 'Property Crimes — Robbery vs. Larceny',
    factPattern:
      'While riding a crowded subway train, Pickpocket skillfully slides a wallet out of a standing passenger’s open coat pocket without jostling the passenger or exerting any force against his body. The passenger does not realize the wallet is missing until ten minutes after exiting the train. Is Pickpocket guilty of robbery?',
    choices: {
      A: 'Yes, because any theft directly from a victim’s person constitutes robbery.',
      B: 'No, Pickpocket is guilty of larceny (not robbery), because robbery requires taking property by force or intimidation/threat of immediate harm, and stealthy pickpocketing without force or struggle lacks that element.',
      C: 'Yes, because the victim was present when the wallet was taken.',
      D: 'No, because a wallet is not tangible personal property.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'Robbery requires a taking from the victim’s person or presence by force or intimidation; stealthy pickpocketing without force or struggle is larceny, not robbery.'
  },
  {
    id: 'CRIM-24',
    subject: 'Criminal Law & Procedure',
    topic: 'Common-Law Burglary — Breaking & Contemporaneous Intent',
    factPattern:
      'Caught in a sudden midnight thunderstorm, Defendant pushes open the closed but unlocked front door of a stranger’s house solely to get out of the rain and dry off. Once inside the hallway, Defendant spots a valuable watch on a table and decides for the first time to steal it, pocketing the watch and leaving. Is Defendant guilty of common-law burglary?',
    choices: {
      A: 'No, because although pushing open a closed unlocked door satisfies "breaking," common-law burglary requires the intent to commit a felony AT THE MOMENT of breaking and entering, not formed after entry.',
      B: 'Yes, because Defendant committed a breaking and entering of a dwelling at night and stole property inside.',
      C: 'No, solely because the front door was unlocked and therefore there was no "breaking."',
      D: 'Yes, under the doctrine of continuing trespass.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'Common-law burglary requires a breaking and entering of a dwelling of another at night with the contemporaneous intent to commit a felony inside at the time of entry.'
  },
  {
    id: 'CRIM-25',
    subject: 'Criminal Law & Procedure',
    topic: 'Fourth Amendment — Terry Stop & Frisk (Reasonable Suspicion)',
    factPattern:
      'At 2:30 a.m., a patrol officer sees Suspect pacing back and forth in front of a closed jewelry store, peering repeatedly through the window and checking the side alley while wearing a heavy winter coat on a warm summer night. As the officer approaches, she notices a distinct L-shaped bulge at Suspect’s waistband consistent with a handgun. The officer briefly detains Suspect and pats down the outside of his coat, immediately feeling a hard metal handgun, which she removes. Was the stop and frisk constitutional under the Fourth Amendment?',
    choices: {
      A: 'No, because the officer lacked probable cause to arrest Suspect before touching him.',
      B: 'No, because a warrant is required before an officer may pat down a pedestrian’s clothing.',
      C: 'Yes, because under Terry v. Ohio, reasonable articulable suspicion of criminal activity justifies a brief investigatory stop, and reasonable suspicion that the detainee is armed and dangerous justifies a protective outer-clothing frisk.',
      D: 'Yes, solely because the stop occurred after midnight.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'Terry v. Ohio, 392 U.S. 1 (1968): reasonable suspicion of criminal activity permits a brief stop; reasonable suspicion that the person is armed and dangerous permits a pat-down frisk for weapons.'
  },
  {
    id: 'CRIM-26',
    subject: 'Criminal Law & Procedure',
    topic: 'Fourth Amendment — Search Incident to Arrest of Vehicle (Arizona v. Gant)',
    factPattern:
      'Police stop Driver for driving with an expired license plate, lawfully arrest him for driving on a suspended license, handcuff him, and lock him in the back of a patrol cruiser. Having no probable cause to suspect contraband in the car and no reason to believe the car contains evidence of the suspended-license offense, an officer searches the car’s glove compartment and finds illegal narcotics. Under Arizona v. Gant, should the narcotics be suppressed?',
    choices: {
      A: 'No, because whenever a driver is lawfully arrested, police may automatically search the entire passenger compartment.',
      B: 'No, because the automobile exception always permits a warrantless search of any stopped vehicle.',
      C: 'No, because a glove compartment carries no reasonable expectation of privacy.',
      D: 'Yes, because under Arizona v. Gant, police may search a vehicle’s passenger compartment incident to arrest ONLY if the arrestee is unsecured and within reaching distance, OR it is reasonable to believe the vehicle contains evidence of the offense of arrest.'
    },
    correctAnswer: 'D',
    ruleBasis:
      'Arizona v. Gant, 556 U.S. 332 (2009): vehicle search incident to arrest is valid only if (1) arrestee is unsecured within reaching distance, or (2) reasonable to believe vehicle contains evidence of the offense of arrest.'
  },
  {
    id: 'CRIM-27',
    subject: 'Criminal Law & Procedure',
    topic: 'Fourth Amendment — Plain View Scope & Exigent Circumstances',
    factPattern:
      'Executing a valid search warrant authorizing police to search Defendant’s house solely for a stolen 65-inch flat-screen television, an officer opens a small six-inch jewelry box on a bedroom dresser and discovers packets of heroin inside. No exigent circumstances exist. Is the heroin admissible under the plain view doctrine?',
    choices: {
      A: 'Yes, because the incriminating nature of heroin is immediately apparent once seen.',
      B: 'No, because the plain view doctrine requires that the officer be lawfully in the vantage point from which the item is seen; opening a small jewelry box exceeded the warrant’s scope because a 65-inch television could not possibly be concealed there.',
      C: 'Yes, because a valid search warrant for a residence authorizes officers to inspect every closed container inside.',
      D: 'No, solely because heroin was not listed in the warrant, even if it had been sitting on top of the kitchen table.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'Plain view requires (1) lawful vantage point (within the scope of the warrant or an exception), (2) lawful right of access, and (3) immediately apparent incriminating character.'
  },
  {
    id: 'CRIM-28',
    subject: 'Criminal Law & Procedure',
    topic: 'Fifth Amendment Double Jeopardy (Blockburger) & Inevitable Discovery',
    factPattern:
      'Defendant is tried and acquitted of armed robbery after allegedly stealing a watch at gunpoint. Following the acquittal, prosecutors indict Defendant for larceny based on the exact same watch-taking incident. In the jurisdiction, larceny is a lesser-included offense whose elements are entirely contained within armed robbery, requiring no additional element of proof. Does the Fifth Amendment Double Jeopardy Clause bar the second prosecution?',
    choices: {
      A: 'Yes, because under the Blockburger same-elements test, two offenses are the "same offense" for Double Jeopardy purposes unless EACH offense requires proof of an element that the other does not; a greater offense and its lesser-included offense are the same offense.',
      B: 'No, because armed robbery requires proof of force or intimidation, which larceny does not.',
      C: 'No, because Double Jeopardy bars retrial only when the first trial resulted in a conviction rather than an acquittal.',
      D: 'No, provided the prosecution offers newly discovered evidence under the inevitable discovery doctrine.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'Blockburger v. United States, 284 U.S. 299 (1932) & Brown v. Ohio: two offenses are the same for Double Jeopardy unless each requires proof of a fact the other does not.'
  },

  // ===================== EVIDENCE (21) =====================
  {
    id: 'EV-08',
    subject: 'Evidence',
    topic: 'FRE 401 & FRE 403 — Relevance and Unfair Prejudice Balancing',
    factPattern:
      'In a civil negligence trial where Defendant admits liability for a fender-bender and the sole remaining issue is the cost of repairing Plaintiff’s bumper, Plaintiff seeks to introduce graphic photographs of an unrelated fatal crash involving a similar SUV to "show how dangerous SUVs can be." Under FRE 401 and FRE 403, what is the proper standard for excluding relevant evidence as unfairly prejudicial?',
    choices: {
      A: 'Relevant evidence must be excluded whenever its danger of unfair prejudice slightly outweighs its probative value.',
      B: 'Under FRE 403, a court may exclude relevant evidence if its probative value is SUBSTANTIALLY outweighed by a danger of unfair prejudice, confusing the issues, or misleading the jury (and here the photos also fail FRE 401 relevance as to bumper repair cost).',
      C: 'Relevant evidence can never be excluded under FRE 403 in a civil trial.',
      D: 'Evidence is admissible under FRE 401 only if it conclusively proves a disputed element.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'FRE 401 sets a low threshold for relevance; FRE 403 permits exclusion only if probative value is substantially outweighed by unfair prejudice, confusion, or waste of time.'
  },
  {
    id: 'EV-09',
    subject: 'Evidence',
    topic: 'FRE 404(a)(2) — Criminal Defendant "Mercy Rule"',
    factPattern:
      'Defendant is on trial for aggravated battery. During the prosecution’s case-in-chief—before Defendant has testified or called any witnesses—the prosecutor seeks to call Defendant’s former coworker to testify that Defendant has a well-known reputation in the community for being violent and hot-tempered. Defense counsel objects under FRE 404(a). How must the judge rule?',
    choices: {
      A: 'Overrule, because violence is directly pertinent to a battery prosecution.',
      B: 'Overrule, because reputation testimony is an approved method of proving character under FRE 405.',
      C: 'Overrule, provided the prosecution gives reasonable advance notice before trial.',
      D: 'Sustain, because under FRE 404(a)(2)(A), the prosecution may NOT introduce evidence of a criminal defendant’s bad character to prove propensity unless the defendant first "opens the door" by offering evidence of his own pertinent good character trait.'
    },
    correctAnswer: 'D',
    ruleBasis:
      'FRE 404(a)(1)–(2)(A): propensity character evidence is barred; in a criminal case, only the defendant may initiate pertinent character evidence, after which the prosecution may rebut.'
  },
  {
    id: 'EV-10',
    subject: 'Evidence',
    topic: 'FRE 405 — Methods of Proving Character (Direct vs. Cross)',
    factPattern:
      'Defendant is charged with wire fraud and opens the door to his character for honesty by calling Neighbor as a character witness. On direct examination, after Neighbor testifies that Defendant has an excellent reputation for honesty, defense counsel asks Neighbor to describe a specific occasion last year when Defendant found a briefcase with $5,000 cash and returned it to its owner. The prosecutor objects. How should the judge rule?',
    choices: {
      A: 'Sustain, because under FRE 405(a), when character is proved circumstantially via reputation or opinion, specific instances of conduct are NOT admissible on direct examination (they are allowed only on cross-examination of the character witness, or under FRE 405(b) when character is an essential element of a charge or defense).',
      B: 'Overrule, because specific acts of honesty are the most reliable proof of truthful character.',
      C: 'Overrule, because once Defendant opens the door, he may prove good character by any method.',
      D: 'Sustain, solely because returning lost cash is hearsay.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'FRE 405(a): character may be proved on direct only by reputation or opinion testimony; inquiry into specific instances is permitted only on cross-examination (unless character is an essential element under 405(b)).'
  },
  {
    id: 'EV-11',
    subject: 'Evidence',
    topic: 'FRE 406 — Habit vs. Character Evidence',
    factPattern:
      'In a negligence suit arising from a backing-up collision in a narrow loading alley, Defendant’s employer offers testimony from a warehouse supervisor that for the past six years, the delivery driver has invariably come to a full stop, sounded his horn twice, and checked both side mirrors every single time he backed out of that alley. Plaintiff objects that this is inadmissible character evidence of carefulness. How should the court rule?',
    choices: {
      A: 'Sustain, because past careful driving is inadmissible character evidence under FRE 404(a).',
      B: 'Sustain, unless the employer produces video corroboration of the driver’s routine.',
      C: 'Overrule, because under FRE 406, a person’s habit—a regular, semi-automatic, specific response to a repeated situation—is admissible without corroboration to prove the person acted in accordance with that habit on a particular occasion.',
      D: 'Sustain, because FRE 406 applies only to organizational routines, not individual drivers.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'FRE 406: evidence of a person’s habit or an organization’s routine practice is admissible to prove conduct on a particular occasion without corroboration or an eyewitness.'
  },
  {
    id: 'EV-12',
    subject: 'Evidence',
    topic: 'FRE 408 — Compromise Offers and Negotiations',
    factPattern:
      'After a dispute arises over whether Contractor breached a commercial roofing contract, Contractor emails Owner: "I admit our crew installed the flashing improperly, so I will pay you $20,000 right now if you drop your claim." Owner rejects the offer and sues. At trial, Owner offers the email solely to prove Contractor’s factual admission that the flashing was improperly installed. Contractor objects under FRE 408. How should the judge rule?',
    choices: {
      A: 'Overrule as to the admission of improper flashing, excluding only the $20,000 settlement figure.',
      B: 'Sustain in full, because under FRE 408, both the compromise offer AND accompanying statements of fact made during settlement negotiations of a disputed claim are inadmissible to prove liability or the validity/amount of the claim.',
      C: 'Overrule, because FRE 408 does not protect admissions of fault made by an opposing party.',
      D: 'Overrule, because email communications are not formal settlement conferences.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'FRE 408(a)(2): conduct or statements made during compromise negotiations about a disputed claim—not merely the offer itself—are inadmissible to prove liability or claim validity/amount.'
  },
  {
    id: 'EV-13',
    subject: 'Evidence',
    topic: 'FRE 409 — Payment of Medical Expenses vs. Accompanying Admissions',
    factPattern:
      'Minutes after colliding with Pedestrian in a crosswalk, Driver runs over and says, "I am so sorry—I was looking at my phone and ran the red light; please send me all of your hospital bills and I will pay them." At the civil negligence trial, Pedestrian offers Driver’s entire statement. Driver objects under FRE 409. How should the judge rule?',
    choices: {
      A: 'Exclude the entire statement under FRE 409.',
      B: 'Admit the entire statement as an opposing party statement under FRE 801(d)(2)(A).',
      C: 'Admit the offer to pay hospital bills, but exclude the statement about looking at the phone.',
      D: 'Exclude the offer to pay hospital bills under FRE 409, but ADMIT the accompanying factual admission ("I was looking at my phone and ran the red light"), because unlike FRE 408, FRE 409 does not bar accompanying admissions of fault.'
    },
    correctAnswer: 'D',
    ruleBasis:
      'FRE 409 bars offers to pay medical expenses to prove liability, but does NOT exclude accompanying statements of fact or admissions of fault.'
  },
  {
    id: 'EV-14',
    subject: 'Evidence',
    topic: 'FRE 410 — Plea Discussions and Related Statements',
    factPattern:
      'Charged with securities fraud, Defendant and his defense attorney meet with the Assistant U.S. Attorney for formal plea negotiations. Hoping for a reduced charge, Defendant admits he falsified two quarterly reports. Plea talks break down, no guilty plea is entered, and the case proceeds to trial. The prosecutor seeks to introduce Defendant’s admission from the plea meeting in the government’s case-in-chief. Is it admissible?',
    choices: {
      A: 'No, because under FRE 410(a)(4), statements made during plea discussions with an attorney for the prosecuting authority that do not result in a guilty plea (or result in a later-withdrawn guilty plea) are inadmissible against the defendant.',
      B: 'Yes, as an opposing party statement under FRE 801(d)(2)(A).',
      C: 'Yes, because Defendant had counsel present and spoke voluntarily.',
      D: 'No, solely because the statement was not recorded under oath.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'FRE 410(a)(4) excludes statements made during plea discussions with a prosecuting attorney if the discussions do not result in a guilty plea or result in a later-withdrawn guilty plea.'
  },
  {
    id: 'EV-15',
    subject: 'Evidence',
    topic: 'FRE 411 — Liability Insurance (Permitted Non-Negligence Purpose)',
    factPattern:
      'A rotted oak tree on a narrow strip of land between two lots falls onto Plaintiff’s garage. In the ensuing negligence suit, Defendant denies owning or controlling the strip of land. Plaintiff offers Defendant’s liability insurance policy specifically insuring that strip of land to prove Defendant owned and controlled it. Defendant objects under FRE 411. How should the judge rule?',
    choices: {
      A: 'Sustain, because FRE 411 imposes an absolute ban on mentioning liability insurance at trial.',
      B: 'Sustain, unless Plaintiff proves Defendant acted recklessly.',
      C: 'Overrule (with a limiting instruction), because although FRE 411 bars liability insurance to prove negligence or wrongful action, it expressly permits admission for another purpose such as proving disputed ownership, control, or agency.',
      D: 'Overrule, because FRE 411 applies only to automobile insurance policies.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'FRE 411 bars liability insurance to prove negligence or wrongful conduct, but allows it for another purpose such as proving bias, agency, ownership, or control.'
  },
  {
    id: 'EV-16',
    subject: 'Evidence',
    topic: 'FRE 412 — Rape Shield Rule (Victim’s Prior Sexual Behavior)',
    factPattern:
      'In a federal criminal sexual assault trial, Defendant contends the encounter was consensual. Defendant seeks to introduce testimony from two third-party witnesses that the victim previously engaged in casual sexual encounters with other men she met at bars, offered to argue she was predisposed to consent. The prosecutor objects under FRE 412. How must the judge rule?',
    choices: {
      A: 'Overrule, because a criminal defendant has an unrestricted right to offer character evidence of a victim’s pertinent trait under FRE 404(a)(2)(B).',
      B: 'Sustain, because FRE 412(a) bars evidence of an alleged victim’s other sexual behavior or sexual predisposition, and prior sexual encounters with third parties offered to show propensity to consent do not fit any FRE 412(b)(1) exception.',
      C: 'Overrule, provided Defendant proves the prior encounters by clear and convincing evidence.',
      D: 'Sustain, only if the prior encounters occurred more than five years earlier.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'FRE 412(a)–(b)(1): in criminal cases, a victim’s other sexual behavior is barred unless offered to prove another source of physical evidence, specific prior instances with the defendant to prove consent, or where exclusion would violate constitutional rights.'
  },
  {
    id: 'EV-17',
    subject: 'Evidence',
    topic: 'FRE 608(b) — Specific Instances of Untruthfulness (No Extrinsic Evidence)',
    factPattern:
      'During cross-examination of a key prosecution witness, defense counsel has a good-faith basis to ask whether the witness lied about her income on a bank loan application two years ago (an uncharged act that never resulted in a conviction). The witness denies lying. Defense counsel then seeks to call the bank’s loan officer and introduce the falsified loan application to prove the witness lied. The prosecutor objects. How must the judge rule?',
    choices: {
      A: 'Overrule, because extrinsic evidence is always permitted to contradict a witness who lies on cross-examination.',
      B: 'Overrule, because a falsified loan application is a crime of dishonesty under FRE 609(a)(2).',
      C: 'Overrule, provided the witness is given an opportunity to explain the loan application under FRE 613(b).',
      D: 'Sustain, because under FRE 608(b), counsel may inquire on cross-examination into specific non-conviction acts probative of untruthfulness, but extrinsic evidence is NOT admissible to prove them—counsel must accept the witness’s answer.'
    },
    correctAnswer: 'D',
    ruleBasis:
      'FRE 608(b): extrinsic evidence is inadmissible to prove specific instances of a witness’s conduct in order to attack or support character for truthfulness (except criminal convictions under FRE 609).'
  },
  {
    id: 'EV-18',
    subject: 'Evidence',
    topic: 'FRE 609(a)(1)(B) — Felony Impeachment Balancing for Criminal Defendant',
    factPattern:
      'At his criminal trial for burglary, Defendant elects to testify in his own defense. To impeach Defendant’s character for truthfulness, the prosecutor offers a four-year-old felony conviction for aggravated assault (which does not involve dishonesty or a false statement). What balancing test governs admissibility under FRE 609(a)(1)(B)?',
    choices: {
      A: 'The conviction is admissible ONLY if its probative value outweighs its prejudicial effect to the criminal defendant—a stricter reverse-balancing test favoring exclusion.',
      B: 'The conviction must be admitted automatically without any judicial balancing.',
      C: 'The conviction must be admitted unless its probative value is substantially outweighed by unfair prejudice under FRE 403.',
      D: 'The conviction is per se inadmissible because aggravated assault is not a crime of dishonesty.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'FRE 609(a)(1)(B): for a criminal-defendant witness, a non-dishonesty felony within 10 years is admitted only if probative value outweighs prejudicial effect to that defendant (stricter than FRE 403).'
  },
  {
    id: 'EV-19',
    subject: 'Evidence',
    topic: 'FRE 612 Refreshing Recollection vs. FRE 803(5) Past Recollection Recorded',
    factPattern:
      'A bystander testifies at trial that she saw the getaway car’s license plate and wrote it down on a receipt three minutes after the robbery while it was fresh in her memory, accurately recording what she saw. On the stand, even after silently reading the receipt, she still has no independent memory of the plate number. The prosecutor seeks both to have the bystander read the plate number from the receipt into the record AND to admit the receipt itself as a prosecution exhibit sent to the jury room. Under FRE 803(5), how should the judge rule?',
    choices: {
      A: 'Bar both reading the receipt and admitting it, because a witness who cannot recall after looking at a writing is incompetent to testify.',
      B: 'Admit the receipt as a prosecution exhibit and allow it to be read, because it satisfies FRE 803(5).',
      C: 'Allow the bystander to READ the recorded plate number into evidence under FRE 803(5), but DENY admitting the receipt itself as an exhibit because a recorded recollection may be received as an exhibit ONLY if offered by an adverse party.',
      D: 'Allow the receipt as an exhibit under FRE 612 because it was used to attempt to refresh recollection.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'FRE 803(5): if admitted as a recorded recollection, the record may be read into evidence, but may be received as an exhibit only if offered by an adverse party.'
  },
  {
    id: 'EV-20',
    subject: 'Evidence',
    topic: 'FRE 613(b) — Extrinsic Evidence of Prior Inconsistent Statement',
    factPattern:
      'At a civil trial, Witness testifies for Plaintiff that the intersection light was green for Plaintiff. Defense counsel cross-examines Witness on other points without asking about a prior unsworn statement Witness made to a neighbor saying the light was red. Witness remains available in the courtroom. Later, during Defendant’s case-in-chief, Defendant calls the neighbor to testify to Witness’s prior inconsistent statement for impeachment. Plaintiff objects solely because defense counsel did not confront Witness with the statement during cross-examination. How should the judge rule?',
    choices: {
      A: 'Sustain, because a witness must always be confronted with a prior inconsistent statement before extrinsic evidence may be introduced.',
      B: 'Overrule, because under FRE 613(b), extrinsic evidence of a prior inconsistent statement is admissible so long as the witness is given an opportunity to explain or deny it (and an adverse party an opportunity to examine the witness) at SOME point—prior confrontation is not strictly required.',
      C: 'Sustain, because unsworn prior inconsistent statements are inadmissible even for impeachment.',
      D: 'Overrule, because prior inconsistent statements are automatically admissible as substantive evidence.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'FRE 613(b): extrinsic evidence of a witness’s prior inconsistent statement is admissible if the witness is given an opportunity to explain or deny it and an adverse party can examine the witness; confrontation need not precede the extrinsic proof.'
  },
  {
    id: 'EV-21',
    subject: 'Evidence',
    topic: 'FRE 701 Lay Opinion vs. FRE 702 Expert Testimony',
    factPattern:
      'At a civil wrongful-death trial, an eyewitness with no engineering or medical background testifies that moments before the crash, Defendant’s pickup truck was traveling "about 75 miles per hour" and that when Defendant stepped out of the truck, he "seemed heavily intoxicated." Defendant objects that both statements are inadmissible expert opinions under FRE 702. How should the court rule?',
    choices: {
      A: 'Sustain as to both statements, because speed and intoxication require scientific expertise.',
      B: 'Sustain as to vehicle speed, but overrule as to intoxication.',
      C: 'Sustain as to intoxication, but overrule as to vehicle speed.',
      D: 'Overrule as to both, because under FRE 701, lay opinion testimony rationally based on the witness’s own perception, helpful to the jury, and not based on scientific or specialized knowledge is admissible—and both vehicle speed and apparent intoxication are classic permissible lay opinions.'
    },
    correctAnswer: 'D',
    ruleBasis:
      'FRE 701 permits lay opinions rationally based on perception, helpful to understanding testimony, and not based on FRE 702 scientific/technical knowledge (e.g., speed, intoxication, handwriting familiarity).'
  },
  {
    id: 'EV-22',
    subject: 'Evidence',
    topic: 'FRE 801(d)(1)(A) — Prior Inconsistent Statement Under Oath (Substantive Non-Hearsay)',
    factPattern:
      'At Defendant’s criminal trial, Witness testifies that she never saw Defendant near the bank. Witness is subject to cross-examination. The prosecutor offers a transcript of Witness’s prior grand jury testimony—given under oath subject to the penalty of perjury—in which Witness stated she saw Defendant run out of the bank carrying a cash bag. May the jury consider the grand jury testimony as SUBSTANTIVE evidence of Defendant’s guilt, not merely for impeachment?',
    choices: {
      A: 'Yes, because under FRE 801(d)(1)(A), a testifying declarant’s prior inconsistent statement given under penalty of perjury at a trial, hearing, grand jury, or deposition is defined as non-hearsay and is admissible substantively.',
      B: 'No, because prior inconsistent statements may be used solely to impeach credibility, never as substantive proof.',
      C: 'No, because Defendant had no opportunity to cross-examine Witness at the grand jury proceeding.',
      D: 'Yes, but only if Witness is now unavailable to testify.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'FRE 801(d)(1)(A): a declarant-witness’s prior inconsistent statement given under penalty of perjury at a trial, hearing, or other proceeding (including a grand jury) or deposition is non-hearsay and substantively admissible.'
  },
  {
    id: 'EV-23',
    subject: 'Evidence',
    topic: 'FRE 803(1) — Present Sense Impression',
    factPattern:
      'While glancing out her office window, Employee casually remarks to her coworker in a calm voice, "Look, that blue delivery van just scraped the side of the parked silver sedan and is pulling away." Although Employee is available to testify, Plaintiff calls the coworker to testify to Employee’s remark. Defendant objects on hearsay grounds, noting that Employee was calm and is available. How should the judge rule?',
    choices: {
      A: 'Sustain, because Employee was not under the stress of excitement.',
      B: 'Sustain, because Employee is available and must be called directly.',
      C: 'Overrule, because under FRE 803(1), a statement describing or explaining an event made while or immediately after the declarant perceived it is admissible as a present sense impression regardless of whether the declarant is excited or available.',
      D: 'Sustain, unless the coworker also saw the collision firsthand.'
    },
    correctAnswer: 'C',
    ruleBasis:
      'FRE 803(1) Present Sense Impression: statement describing or explaining an event made while or immediately after perceiving it; requires neither excitement nor declarant unavailability.'
  },
  {
    id: 'EV-24',
    subject: 'Evidence',
    topic: 'FRE 803(2) — Excited Utterance',
    factPattern:
      'Two minutes after narrowly escaping a fiery three-car highway crash, a trembling, tearful bystander tells a responding paramedic, "The black pickup swerved across three lanes and rammed the minivan!" At the civil trial, the bystander cannot be located, and Plaintiff calls the paramedic to testify to the bystander’s statement. Defendant objects on hearsay grounds. How should the judge rule?',
    choices: {
      A: 'Sustain, because the two-minute delay disqualifies the statement as a present sense impression and therefore bars it.',
      B: 'Overrule, because under FRE 803(2), a statement relating to a startling event made while the declarant remained under the stress of excitement caused by the event is admissible as an excited utterance.',
      C: 'Sustain, because excited utterances are admissible only if made by a party to the lawsuit.',
      D: 'Sustain, under Crawford v. Washington.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'FRE 803(2) Excited Utterance: statement relating to a startling event or condition made while the declarant was under the stress of excitement that it caused.'
  },
  {
    id: 'EV-25',
    subject: 'Evidence',
    topic: 'FRE 803(3) — State of Mind & Future Intent (Hillmon Doctrine)',
    factPattern:
      'Before vanishing on Friday evening, Decedent told her sister over lunch, "I am driving up to Pine Ridge Cabin tonight to inspect the roof." In a subsequent civil insurance dispute where the key factual issue is whether Decedent traveled to Pine Ridge Cabin that night, Plaintiff offers the sister’s testimony recounting Decedent’s lunch remark. Defendant objects on hearsay grounds. How should the judge rule?',
    choices: {
      A: 'Sustain, because out-of-court statements of intent cannot be used to prove subsequent conduct.',
      B: 'Sustain, because FRE 803(3) applies only to statements of physical pain or emotion.',
      C: 'Overrule, solely as a statement against interest under FRE 804(b)(3).',
      D: 'Overrule, because under FRE 803(3) and the Hillmon doctrine, a declarant’s statement of then-existing state of mind—including a plan or intent to do a future act—is admissible to prove that the declarant acted in accordance with that intent.'
    },
    correctAnswer: 'D',
    ruleBasis:
      'FRE 803(3) & Mutual Life Ins. Co. v. Hillmon: statements of then-existing mental state or future plan/intent are admissible to prove subsequent conduct in conformity with the plan.'
  },
  {
    id: 'EV-26',
    subject: 'Evidence',
    topic: 'FRE 803(4) — Statements for Medical Diagnosis or Treatment',
    factPattern:
      'Brought to an emergency room after being struck in a crosswalk, Patient tells the treating physician: "My right hip is in excruciating pain—I was hit by a speeding delivery truck while crossing the street, and the driver was clearly drunk and ran the red light." At the civil trial, Patient’s physician is called to repeat the statement under FRE 803(4). How should the judge rule?',
    choices: {
      A: 'Admit the statements of current pain and general cause ("hit by a truck") as reasonably pertinent to medical diagnosis or treatment, but EXCLUDE the statements attributing fault ("the driver was clearly drunk and ran the red light"), which are not pertinent to treatment.',
      B: 'Admit the entire statement because anything spoken to a treating doctor is covered by FRE 803(4).',
      C: 'Exclude the entire statement because Patient is available to testify at trial.',
      D: 'Admit only the statement of current pain, excluding even the fact that Patient was hit by a truck.'
    },
    correctAnswer: 'A',
    ruleBasis:
      'FRE 803(4) covers statements made for and reasonably pertinent to medical diagnosis or treatment (symptoms, pain, general cause), but generally excludes statements assigning fault or identifying a tortfeasor.'
  },
  {
    id: 'EV-27',
    subject: 'Evidence',
    topic: 'FRE 804(b)(2) — Dying Declaration Scope (Homicide & Civil Only)',
    factPattern:
      'During an armed robbery, Victim is shot in the chest. Believing his death is imminent, Victim whispers to a nurse, "Marcus shot me and took my watch." Victim survives the surgery but suffers permanent brain trauma leaving him completely unable to testify (unavailable under FRE 804(a)). At Marcus’s criminal trial for Armed Robbery (NOT homicide), the prosecutor offers Victim’s statement solely under the dying declaration exception (FRE 804(b)(2)). Is it admissible as a dying declaration?',
    choices: {
      A: 'Yes, because Victim believed death was imminent, spoke about the cause of his injury, and is unavailable.',
      B: 'No, solely because Victim did not actually die.',
      C: 'No, because under FRE 804(b)(2), a dying declaration is admissible ONLY in a homicide prosecution or in a civil case—not in a non-homicide criminal prosecution such as armed robbery.',
      D: 'Yes, as a statement against interest under FRE 804(b)(3).'
    },
    correctAnswer: 'C',
    ruleBasis:
      'FRE 804(b)(2): dying declarations are admissible only in a prosecution for homicide or in a civil case (and require declarant unavailability, belief in imminent death, and relation to cause/circumstances).'
  },
  {
    id: 'EV-28',
    subject: 'Evidence',
    topic: 'Marital Communications Privilege & FRE 1002 Best Evidence Rule',
    factPattern:
      'At Defendant’s federal criminal fraud trial, Defendant’s ex-wife (now divorced) willingly testifies for the prosecution. She seeks to testify to two things: (1) a private confession Defendant whispered to her alone in their bedroom while they were still married, and (2) the exact payment terms written in a signed investment contract she once read—without the prosecution producing the original contract, a duplicate, or any excuse for its absence. Defendant objects to (1) on marital privilege grounds and to (2) under the Best Evidence Rule. How should the judge rule?',
    choices: {
      A: 'Overrule both objections, because divorce terminates all marital privileges and a witness may always summarize documents she personally read.',
      B: 'Sustain BOTH objections: (1) although divorce ends the spousal testimonial privilege, the confidential marital communications privilege survives divorce and may be invoked by Defendant; and (2) under FRE 1002, proving the exact terms of a writing requires producing the original (or an FRE 1003 duplicate) absent an FRE 1004 excuse.',
      C: 'Sustain the Best Evidence objection, but overrule the marital privilege objection because the ex-wife is testifying willingly.',
      D: 'Sustain the marital privilege objection, but overrule the Best Evidence objection because the ex-wife has firsthand knowledge of the contract.'
    },
    correctAnswer: 'B',
    ruleBasis:
      'Confidential marital communications privilege is held by both spouses and survives divorce (unlike spousal testimonial privilege); FRE 1002 requires the original writing to prove its contents absent a valid excuse.'
  }
];
