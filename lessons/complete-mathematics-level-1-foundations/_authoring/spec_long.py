import importlib, os
TITLE="Complete Mathematics, Level One: Mathematical Foundations"
OPENING="A blank pale workbench, softly lit; nothing has been placed on it yet."
OPENING_TRANSITION="originIris"
OPENING_REASON="Opening: the lesson irises open from the centre of a blank workbench, where the first numeral will land."
def M(span,dur,arc,sw,du,dr,kc,first_b,concept,palette,bg,line):
    return dict(span=span,dur=dur,arc=arc,music=dict(swells=sw,ducks=du,drops=dr,keyChanges=kc),first_b=first_b,concept=concept,palette=palette,bg=bg,musicLine=line,beats=[],continuity=None,title=concept)
P="Pale #F4F5F7 workbench, ink #151517 numerals, white cards, orange #FF7038 for the item being named, blue #427BFF for confirmed answers, mint #65D79D for valid or complete."
DUCK="The single continuous bed stays about 24 dB under the voice and ducks 3 dB on every definition."
META=[
 M((3,10),41,"Curiosity turns into a sense of order as the first six number types walk into their frames.","A small lift as the family wall appears.","Hold the bed low under every definition so the numerals stay clear.","No drop; the bed stays present through every pause.","Stay in one key so the opening feels settled.",None,"Understanding numbers",P,"reactiveDots",DUCK),
 M((11,16),52,"Order becomes surprise: the last family member refuses to sit still in any frame.","Swell gently as composites open into rectangles.","Duck on each definition, lighter on the example lists.","A one-beat thinning of the bed just before irrational numbers are named.","Shift up a tone at the irrational reveal, then return.",None,"Understanding numbers",P,"parallaxPlanes",DUCK),
 M((18,24),57,"Playful and concrete: apples make the four operations feel like things you can do with your hands.","Lift softly on the pour-together, take-away, groups and share moments.","Duck 3 dB under every sentence that states an operation.","No drop.","Stay in one key.",("marginSweep","New concept: the number family wall clears and a fresh workbench with apple baskets slides in from the margin."),"Basic arithmetic",P,"geometricField",DUCK),
 M((26,35),52,"Tension from a tempting wrong answer, resolved by a clear rule and a left-to-right habit.","Rise through the BODMAS letters, release on sixteen.","Duck for every rule sentence.","A short thinning of the bed when the wrong answer is exposed.","No key change.",("floorRise","New concept: the apple baskets drop away and a priority ladder builds upward from the floor."),"Order of operations",P,"darkStage",DUCK),
 M((37,47),52,"Discovery: pairs and hops reveal the same hidden structure inside a number.","Swell when the factor rectangles click together.","Duck for each list of factors.","No drop.","No key change.",("shutterSplit","New concept: the ladder splits open horizontally to reveal two parallel ideas, factors and multiples."),"Factors and multiples",P,"reactiveGrid",DUCK),
 M((48,61),57,"Confidence builds from the common-multiple hunt into the first look at a fraction.","Lift as the two lists meet at twelve.","Duck for each fraction type.","No drop.","No key change.",("cornerIris","New worked step: the focus narrows to a single pair of lists for the lowest common multiple."),"Factors and multiples",P,"scanStrip",DUCK),
 M((62,70),47,"Calm, steady working: same denominators, different denominators, then subtract and multiply.","Gentle lift when five sixths appears.","Duck on every worked line.","No drop.","No key change.",("diamondBloom","New operations section: the fraction types clear and the working bench opens for adding."),"Fractions",P,"paleDrift",DUCK),
 M((71,79),38,"A neat trick lands, then a clean new topic begins.","Small swell on five sixths.","Duck on the reverse-and-multiply rule.","No drop.","Brighten slightly at the decimal point.",("slideLeft","New worked step: division of fractions gets its own bench, sliding in from the right."),"Fractions",P,"lightLeaks",DUCK),
 M((80,88),43,"Easy and rhythmic: four decimal operations, then percentages arrive as parts out of a hundred.","Lift as the hundred-cell grid fills.","Duck on each answer.","No drop.","No key change.",("graphOrigin","New topic: the ruler grows from the origin as decimals begin."),"Decimals",P,"depthFog",DUCK),
 M((89,94),32,"Satisfying proof: twenty percent of two hundred becomes forty, and conversions follow.","Swell on forty.","Duck on each conversion.","No drop.","No key change.",("gutterOpen","New worked step: a window opens onto the hundred-cell grid for the percentage of a number."),"Percentages",P,"colorFlood",DUCK),
 M((96,103),53,"Intuition for sharing in proportion: paint pots show why ratios simplify and match.","Lift when the two ratios match.","Duck for each ratio statement.","No drop.","No key change.",("ledgerSplit","New concept: the percentage grid splits down the middle into two paint pots for a ratio."),"Ratio and proportion",P,"splitContrast",DUCK),
 M((105,112),56,"Practical and warm: rounding rolls toward the nearest answer, and the level closes with a sense of a foundation laid.","Swell to a warm resolution on the closing line.","Duck for the two rules.","A brief thinning before the closing sentence.","Resolve to the home key on the last line.",("horizonStretch","New concept: the paint pots slide away and a long number-line horizon stretches across the stage."),"Rounding and approximation",P,"parallaxPlanes",DUCK),
]
CHUNKS=META
for i in range(1,13):
    p=os.path.join(os.path.dirname(__file__),f'c{i:02d}.py')
    if os.path.exists(p):
        mod=importlib.import_module(f'c{i:02d}'); META[i-1]['beats']=mod.BEATS; META[i-1]['continuity']=mod.CONTINUITY; META[i-1]['title']=getattr(mod,'TITLE',META[i-1]['title'])
        META[i-1]['concept']=getattr(mod,'CONCEPT',META[i-1]['concept'])
