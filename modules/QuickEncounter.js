/*
27-Aug-2020     Created
31-Aug-2020     Switch to creating a Journal Entry and then dragging it to the map for the saved Encounter
3-Sep-2020      Try simpler approach, starting with cleaner creation of a Quick Encounter Journal
3-Sep-2020      0.0.3: onClose, check that we don't have a note in the VIEWED scene and then place one
                Save tokens as an array rather than individuals
11-Sep-2020     Have a Create Quick Encounter and Run Quick Encounter button
                If nothing is selected, then pop open a help Dialog - perhaps with an offer to create a template Journal Entry
                Add imports from foundry.js to improve linting
                NOTE: We search the candidate Journal Entries on the fly (in the future, potentially even without opening them)
                An alternative would be to hook on renderJournalSheet and flag it there if it has Actors; might be marginally faster
12-Sep-2020     create() deletes the token from the canvas, not just the token
                runFromJournal doesn't create a token, just puts the tokenData in the Journal
                (and then the create() creates the tokens from the Journal)
                Split createCombat into createTokens and createCombat so that Method 1 and Method 2 are more modular
13-Sep-2020     Slightly adjust the position of the dropped tokens around the base corner of the map Note
14-Sep-2020     Add template info for Encounters - the Journal Entry is shown and then auto-deleted if you don't change it
                0.3.4: Extract Actor information when closing and update the Journal Entry flags
                This can then also trigger storing the Scene if you open the Journal Entry from a Note
                We'd like to record embedded Actors on rendering but that creates a render loop (because setFlag -> refresh -> render)
                So instead we record them on close
                Have to use a timer to wait for the window to be fully closed
15-Sep-2020     v0.4.0: Because deleting a Journal Entry triggers a close of any related Journal Sheet, we have to check in the close Hook
                that we don't delete the Tutorial if it already is deleted
                - Replace forEach with for/of to remove async operation ambiguities
                - Ask Before switching Views
15-Sep-2020     v0.4.0: Refactor to make flow identical for Method 1 or Method 2 (just use saved tokens preferentially)
                v0.4.1 on closeJournalSheet, if we don't find a Map Note then create one
16-Sep-2020     v0.4.1: findCandidateJournalEntry return open sheets without mapNotes
                Pop a dialog if there's no corresponding map note found
                When you drag in tokens, summarize the number of each Actor and (5e) display XP
20-Sep-2020     v0.4.2: extractActors(): Extract # of Actors using previousSibling because parent is confused by having a sentence with a number
                Also, whisper the Total XP to the GM, not to everybody
21-Sep-2020     v0.4.2: Ignore Friendly tokens which might be selected (typically PCs) - this should probably be an option/dialog
25-Sep-2020     v0.5.0: Dialog to check if you want friendlies in your Quick Encounters
26-Sep-2020     v0.5.0: If you previously saved a token to the Encounter, "freeze" its data by updating it back to the saved value
                (This handles the case of Token Mold or other modules adusting its data)
                v0.5.0: Remove putting XP in chat - just put it before the activation button in the Journal Entry
                v0.5.0: Add switchToMapNoteScene() - waits for up to 2s to find the map Note in the other scene
                v0.5.0: Add the Quick Encounters button dynamically when you render the Journal Entry, regardless of Method 1 or 2
                0.5.0 Token.create() was returning a single token if you passed in a single-element array of token data; fixed to check
27-Sep-2020     v0.5.1: Increase the timeout when waiting for tokens to draw before adding to the Combat Tracker
                v0.5.1: run(): Uses saved Tokens if they exist, but otherwise supplements with created ones from the embedded Actors
28-Sep-2020     v0.5.1: Method 1: Put per opponent XP next to each Actor and then (always) put total XP with the button
29-Sep-2020     v0.5.1: FIXED: findOpenQETutorial(): Use Journal Entry name to match instead of jQuery
                v0.5.1: Create a separate dynamic section at the top of a Quick Encounter Journal Entry
3-Oct-2020      v0.5.3: FIXED: If you have the Tutorial Journal Entry open and try to save a Journal Entry and then close it, it will delete the Journal ENTRY
                - because it's searching the WHOLE DOM for QuickEncountersTutorial, not just the particular Journal SHeet being closed
                v0.5.3: FIXED: Remove any existing versions of the dynamic QE Journal button first before recomputing it
                    (because in Foundry v0.7.3 if you save with it, it will get added to the underlying content)
5-Oct-2020      v0.5.3b: Make templates/how-to-use.html based on lang phrases to make translation easier
                Remove QE.ERROR.HowToUse (unused) and rename QE.TITLE.HowToUse to QE.HowToUse.TITLE for consistency
                Rename QE.BUTTON.CreateQuickEncounter to QE.CreateQuickEncounter.BUTTON
                v0.5.3c: No longer asks every time you open a Quick Encounter whether you want a Map Note, instead:
                - Puts a warning in the QE dynamic section
                - Asks you when you go to run it (already did this)
                v0.5.3d: Add option to "freeze" captured tokens so that TokenMold doesn't regenerate HP, name, etc
                (Default is true so that only newly generated tokens are changed )
12-Oct-2020     v0.6.0: Allow Quick Encounters to use Compendium links
15-Oct-2020     v0.6.0c: Handle multipliers that are dice rolls, e.g. 1d4+2 Vampire Spawn
                (Note they must be in Foundry [[/r 1d4+2]] form  to be recognized)
15-Oct-2020     v0.6.1: Prototype embedded vs companion dialog methods
6-Nov-2020      v0.5.5:  When you close/delete the Combat Tracker, pop up a dialog with info about the XP and XP per Player token
                Add a config option to turn this on/off (displayEncounterXPAfterCombat) provided this is DND5E
                Remove implicit localize in name&hint for config options
7-Nov-2020      v0.5.5: Rename putXPInChat to computeTotalXP      
                v0.5.5b: Tweak the dialog
9-Nov-2020      v0.6.1b: Use optional chaining to reduce chained tests for null                
                v0.6.1d: Add isSavedToken flag to generated tokens to distinguish between those generated from Actors and those saved
                createTokenDataFromActors(): Added setting isSavedToken=false
                Removed frozen flag and push that into createTokens where we can use isSavedToken
                NOTE: There should be no upgrade issue here since we do not save this flag - we regenerate it from saved tokenData
                - Increase random placing of generated (not saved) tokens to +/- one full grid square
                - Refactor Map Note related functions to EncounterNote: switchToMapNoteScene(), noMapNoteDialog(), mapNoteIsPlaced()
11-Nov-2020     v0.6.1f: runFromEmbeddedButton: REMOVED (replaced with direct call since we always have the quickEncounter)   
                v0.6.1g: REMOVED addTokenDataToJournalEntry() - one-liner only called from one other function     
                v0.6.1h: More o.o. approach with QuickEncounter instantiation - but allow for backward compatibility        
                If you have token(s) selected AND a Quick Encounter Journal Entry open, ask if you want to run it or add the token to it
                Added QEDialog.buttons3() for 3-button dialog
12-Nov-2020     v0.6.1j: Refactor createFromTokens() into create JournalEntry and call to new instance method addTokens()    
                Remove extractedActorTokenData as a class parameter and make it generated (either in template or full form)           
                - generateTemplateExtractedActorTokenData() or generateFullExtractedActorTokenData() (renamed from createTokenDataFromActors)
                - make combineTokenData() an instance method
13-Nov-2020     0.6.1k: createOrRun(): RENAMED to runAddOrCreate()    
                addTokens(): Add udpateJournalEntryById() to serialize updated quickEncounter  
                extractQuickEncounter(): If quickEncounter is stored, then use that  
                serialize/deserialize QuickEncounter using JSON    
14-Nov-2020     0.6.1l: update(): ADDED to receive changes from Companion dialog
15-Nov-2020     0.6.1m: Alt-Run makes all tokens invisible; Ctrl-Run makes them all Visible
                0.6.1n: If we removed all the Actors, then remove the whole Quick Encounter
                0.6.1o: init(): Remove localized version of QE.Version (which can't be read at this point); add MODULE_VERSION
                Store MODULE_VERSION in the Quick Encounter qeData just in case we make future changes to how it's encoded
                deserializeFromJournalEntry(): Push savedTokensData into extractedActors
                extractQuickEncounter(): Code old method with qeVersion=0.5
                v0.6.2a: addTokens(): Ignore undefined savedTokens from old method
                Make useEmbeddedMethod=false the default going forward
                v0.6.2b: Bug fix: Use game.scenes.viewed to populate the name of the created Journal Entry
                Add a try/catch around tokens.update (because of problems with missing data)
                v0.6.3: Switch Use Embedded OPtion to Use Companion Dialog option
16-Nov-2020     v0.6.3b: onDeleteCombat(): Round computed XP per player    
17-Nov-2020     v0.6.4: Method 3: Open a vanilla Journal Entry and ask if you want to add selected tokens to it   
                QEDialog.buttons3: Remove the 3rd button if the 3rd callback isn't provided    
18-Nov-2020     v0.6.4c: Tweaked test for extractedActorIndex to not take this path on 0
                getNumActors: Now takes rollType parameter "full" (which rolls randomly) or "template" which rolls
27-Nov-2020     v0.6.7: BUG: 0.6.5: Wildcard Randomization doesn't work when placing tokens using Method 2   
                generateFullExtractedActorTokenData(): Call Token.fromActor() which does the merge but also handles wildcard token images 
28-Nov-2020     v0.6.8: BUG: If you have a Journal Entry with multiple DIFFERENT mentions of the same creature, you get combinatorial multiplication of tokens etc.                            
                Change expandedTokensData to generatedTokensData and make it per extractedActor (in the same wau the savedTokenData is)
                addTokens(): Search the actor list to see if there's another Actor to add tokens to
                constructor(): Always provide a (possibly empty) savedTokensData array
30-Nov-2020     v0.6.9: Bug: When you add tokens to an existing QE with that Actor, it should fill in all generatedTokens and then increase numActors  
                addTokens(): Add remaining tokens to the 0th element for this actorId; 
                Analyze the added tokens only (was previously adding existing tokens en masse which doesn't work for multiple instances of the same Actor)          
1-Dec-2020      v0.6.10: First attempt to reuse the existing QE dialog (not using app.id)  
                v0.6.11:   Fixed bug: If you were using a die roll, added tokens were added twice    
5-Dec-2020      v0.6.13: Add this.clickedNote. Set QuickEncounter.hoveredNote in Hook.hoverNote and then transfer to this.clickedNote if the Journal Entry matches
6-Dec-2020      v0.6.13c: Keep the same clickedNote as long as the JE is open (even if you hover somewhere else)
7-Dec-2020      v0.6.13f: Apply shift between sourceNote and originalNote (if present) to shift tokens
                (Note that we cannot compare savedTokens[0] coords because we might have moved the original note)
8-Dec-2020      v0.6.13h: checkAndFixOriginalData(): For backward compatibility, if we can recover the originalNote (because it's coordinates
                match one of the tokens) - then do so  
11-Jan-2021     0.7.0a: Namespace constants with QE structure    
                Remove the option to not use the QE Dialog     
                0.7.0b: First cut at saving tiles as well as tokens 
14-Jan-2021     Have to (for now) add the QE button to the Tiles menu - would be better if it created a non-modal dialog that you could use for other assets
                Check throughout for extractedActors?.length (in case you only have tiles)
19-Jan-2021     0.7.0d: Set QE coords from tokens, or if not set, from Tiles
20-Jan-2021     0.7.1a: Fixed: If you run an Encounter and then try to edit the setting, will choke on the JSON save (because of sourceNote)
                - save as sourceNoteData instead
                Move shift calculation to run() and pass to createTokens and createTiles
6-Feb-2021      0.7.3a: Add Setting: Automatic QE on Embedded Actors (open QE with any JE with embedded Actors, even if you haven't saved tokens/tiles)                
                Always put a Show QE button on the JE dialog (in case you close it)
                0.7.3b: Put a Hide QE button on the QE Dialog
7-Feb-2021      0.7.3c: Initialize hideQE null       
                Add journalEntry.showQEOnce to force showing on creation   
                0.7.3e: Re-extract the quickEncounter at show button press time, because otherwise if a QE was created from the HTML, it is not available at button creation time
29-Mar-2021     0.8.0b: If you are viewing the Journal Entry directly out of a Compendium, make a read-only QE dialog without token placement operations
                and instructions about how to use it
25-May-2021     0.8.0c: Testing with Foundry 0.8.5: (but will need to verify/edit for Foundry 0.7.x)
                    - TOKEN_DISPOSITIONS -> CONST.TOKEN_DISPOSITIONS                
                    - canvas.tiles no longer exists; replace with Tile.layer.controlled or Tile.layer.placeables as appropriate
                    - replace deleteMany with canvas.scene.deleteEmbeddedDocuments()
                0.8.0d: createCombat(): Adjust for Token object now being on TokenDocument.object
27-May-2021     0.8.0e: Test for 0.8.x vs 0.7.x and use new methods accordingly                
                - constructor(): Check this.extractedActors (was failing on iteration is extractedActors was null because of old QE method)
28-May-2021     0.8.0f: Use TOKEN_DISPOSITIONS or CONST.TOKEN_DISPOSITIONS as appropriate     
5-Jun-2021      0.8.1a: Fixed: Issue #43: onDeleteCombat() was not correctly computing nonFriendlyNPCTokens using t.token.data    
2-Aug-2021      0.8.2a: Fixed: Issue #46: : Reducing and then increasing the number of placed tokens creates ghost tokens
                - generateExpandedTokenData() - needed to call actor.getTokenData() to correctly set token info      
                0.8.2b: run(): Switch background/foreground and create relevant tiles
                addTiles(): Store .layer ("background" or "foreground" or undefined)
3-Aug-2021      0.8.2c: createTokens()  - set hidden flag before creating tokens; this seems to correctly override saved tokens but still not the generated ones
8-Aug-2021      0.8.3a: #50 v0.8.2: getEncounterScene() is failing because of the new structure of scene.notes
                - if Foundryv8 check scene.notes map
                0.8.3b: #49: generateFullExtractedActorTokenData() was storing the full TokenData() object with prototypes (it used to be just a simple object of data)
                Used Object.fromEntries(Object.entries(tokenData)) to strip off non own properties
9-Aug-2021      0.8.3c: generateFullExtractedActorTokenData(), addTokens(), addTiles(): 
                Use toObject() to recover just the object (ownProperties) before duplication   
10-Aug-2021     0.8.3d: Hooks.on('closeJournalSheet'): Switch to JournalEntry.deleteDocuments(ids) to delete Tutorial JE on close   
25-Aug-2021     0.8.4: Issue #52: generateFullExtractedActorTokenData(): Don't use toObject() if Foundry 0.7.x                          
26-Aug-2021     0.8.4b: Fix for other problems with reference to toObject() in Foundry 0.7.x
13-Sep-2021     0.9.0: Support Foundry 0.8+ only; new features
26-Oct-2021     0.9.0b: Issue #53 (Add option to delete added tokens after the Combat Encounter)
                0.9.0c: Rename nonFriendlyNPCTokens to hostileNPCCombatants for accuracy
28-Oct-2021     0.9.0d: Issue #54 (Option to "record" the tokens but leave them on the map and then just add them to the CT)
                Issue #34 (Feature request: Add option to not add the combatants to the tracker #34)
                - Multiple options: Leave/Delete + Add/Don't Add to CT
                See https://github.com/spetzel2020/quick-encounters/issues/55#issuecomment-954239542 for thoughts
1-Nov-2021      0.9.0e Visual representation of tokens that are part of the Quick Encounter but are still on the Scene
                (and therefore shouldn't be regenerated)
                Also, CURRENT approach generates tokens if they don't already exist - ALTERNATIVE would be to record the tokens you Deleted
                and only regenerate those
9-Nov-2021      0.9.0g: Change the Show Delete Tokens after Add setting to be a simple "Delete the Tokens on the Scene" - if cleared you have to delete them manually
15-Nov-2021     0.9.1a: Merged in https://github.com/spetzel2020/quick-encounters/pull/59 (ironmonk88, fixes to work with Monk's Enhanced Journal)
                0.9.1b: Fix Issue #63 (wasn't freezing a captured token from further change)
                0.9.1d: Fix Issue #61: Move the Encounter opponents to the top of the JE (so in PinCushion the preview will show them)
16-Nov-2021     0.9.2a: "Fix" Issue #62: Suppress MEJ popping up JE so it will happen on the explicit JE render (except now you just get the orphan Journal Sheet without MEJ)   
6-Dec-2021      0.9.3a: Merged Spanish translation
                        Expand Foundryv8 checks for both 0.8 and 0.9
                0.9.3b: New setting for "Show Add to CT checkbox"  (showAddToCombatTrackerCheckbox); added English tags    
14-Dec-2021     0.9.3d: Plumb "Add to CT" checkbox - persist in QE structure (as part of extractedActors) and use in:
                createTokens(): spread either true or the extractedActor setting to the token data and then we have to copy to all the tokens
                createCombat(): add token to the Combat Tracker if addToCombatTracker set (the default)
15-Dec-2021     0.9.3f: Fix this deprecation error  at QuickEncounters#1173 You are calling PlaceableObject.create which has been deprecated in favor of Document.create or Scene#createEmbeddedDocuments.
21-Dec-2021     0.9.5a: In init, set the QuickEncounter.isFoundryV8Plus variable for choosing different code-paths/data models
1-Jan-2022      0.9.6b: Tile.layer no longer exists; must look at canvas.foreground and canvas.background
11-Jan-2022     0.9.7a: extractActors(): Lingering use of dataPack.entity; Fix Issue #77
31-Jan-2022     0.9.8a: getNumActors(): Add async:false to Roll.evaluate() to keep synchronous; we can also change this to an await-ed call
3-Feb-2022      0.9.9a: Fixed: Issue #79 (Issue adding tiles to quick encounter ): Convert deprecated Tile.create() to Scene#createEmbeddedDOcuments()
8-Feb-2022      0.9.10a: Fixed Issue #81 (Run Encounter from Compendium fails) using PR#80 (thanks https://github.com/jsabol)
                (Also checks for existing Actor before importing)
10-Feb-2022     0.9.10b: Typo in first parameter of importFromCompendium(); should be pack object, not pack name   
17-Feb-2022     1.0.1a: Split out inner extractQuickEncounterFromJE() so we can call from Note creation
26-Feb-2022     1.0.1d: Accept new options parameter to QuickEncounter.run() and override map check if options.isInstantEncounter
                Trying to fix: If you didn't have a Map Note, and were prompted to create one, didn't then run the QE
25-Apr-2022     1.0.2a: Issue 88: Alt- and Ctrl- accelerators should work with the Run Instant Encounter button 
                Override the click and submit so we can pass the event (and eventually determine if Ctrl- or Alt- were used)  
5-May-2022      1.0.3a: First cuts for Foundry v10
                init(): Set QuickEncounter.isFoundryV10Plus; extractActors(): look for content-link (changed from entity-link) and other changes
                1.0.3b: generateFullExtractedActorTokenData(): Yet another way to strip tokenData of prototype information so it can be duplicated
8-Aug-2022      1.0.4b: generateFullExtractedActorTokenData(): Under Foundry v10 skip new TokenDocument() call because Actor.getTokenData() already returns a TokenDocument
                1.0.4c: Issue #92: Foundry v10 Testing 3 (Build 277): A QE is no longer generated from a Journal Entry with embedded Actors
                Added a hook on renderJournalPageSheet and new instance method buildQEDialog()     
15-Aug-2022     1.0.4d: extractActors(): Strip off "Actor." prefix from UUID (because our later lookup is only an Actor one)   
29-Aug-2022     1.0.4e: onRenderJournalPageSheet(): To handle new (Foundry v10) and pre-multi-page Journals we check:
                    1. Is there an embedded Quick Encounter in the Journal Page Sheet
                    2. Is there an embedded Quick Encounter in the parent Journal Sheet
                    3. Is there a Quick Encounter which can be generated from the embedded Actors in the Page
                    4. (Not in this hook, but for Foundry <=v9) Extract QE from embedded Actors in the Journal Sheet     
                1.0.4g: Convert serializeIntoJournalEntry to use journalEntry or journalEntryPage      
                displayQEDialog() now passes journalSheet.title to new QEDialog()  
31-Aug-2022     1.0.4j: Serialize QE into Journal Page (Foundry v10)
                Pass qeJournalEntry to QESheet so it can be passed back for remove()
                Set journalEntry in qeData (but make sure in serialize to null before serializing the whole JE object into JE)   
                1.0.4k: getEncounterScene should look for Journal Entry instead of Journal Entry Page   
1-Sep-2022      1.0.4k: Move getEncounterScene() to EncounterNote from QuickEncounter     
                1.0.4l: More data->document to remove deprecation warnings  
                createFrom(): Link the Quick Encounter to the JournalEntryPage if available 
2-Sep-2022      1.0.5a: Support new [Add] button from QE dialog to allow adding tokens/tiles (instead of using the external fist icon on the "open" QE)
                runAddOrCreate(): Check first if we have a clickQE (the [Add] button in an existnig QE dialog)
14-Sep-2022     1.0.5b: Fixed #107: createTokens() was updating createdTokens[i] to undefined if there were no changes
                1.0.5c: Fixed #103: Can't Add captured tokens to existing QE: onRenderJournalPageSheet() now serializes the JE QE into JournalEntryPage0
                if it's not already found; other JEPages are either empty or generated from embedded Actors.
                1.0.5e: #98 Closing the JE should close all open QEs: closeJournalSheet Hook iterates through #sheets using getPageSheet()
16-Sep-2022     1.0.5f: #106 Set an isMigratedToV10 flag at the Journal Entry level the first time we push a QE into the JournalEntryPage0,
                and then ignore any JE-level QE with that flag set.
                This should mean that when we remove the QE from JournalEntryPage0 it will NOT default back to the JE level
                1.0.5g: #99  Suppress onRenderJournalPageSheet hook if JournalPageSHeet is being edited (isEditable is set)
3-Oct-2022      1.0.6a: #109: Referenced JournalEntryPage in Foundry v9
11-Oct-2022     1.1.0b: #108: Simplify Show QE behavior for Foundry V10 (Show button always visible; use Close to temporarily close a QE)
                getJournalSheetHeaderButtons(): In FoundryV10 always add ShowQE button; Show button opens all QEs with displayed JournalEntryPages
                displayQEDialog(): Honor showQEAutomatically setting but no per QE Hide ability
19-Oct-2022     1.1.0c: #114: Was attempting to pop up a Journal Sheet for a Journal Entry Page  
                1.1.0d: #94: Specific a default folder (defaultQEFolder) in Settings (which is looked up at QE creation time)              
20-Oct-2022     1.1.0e: #116:QEs with embedded Compendium Entries don't run - strip off extraneous info in getActor()
25-Oct-2022     1.1.1a: #117: Add Missing i18n tags
31-Oct-2022     1.1.1b: #40: [Suggestion/Request] Work with roll tables - Partial: Extracts rolltables (although this will generate QEs for any rolltable in a JE)
                1.1.1c: #40: Add yet another Setting to not look for Rolltables unless wanted
2-Nov-2022      1.1.1d: #40: Add rollTables to qeData and QuickEncounter constructor      
9-Nov-2022      1.1.1e: #40: Generate additional extracted Actors from the rollTables (which will then be generated into tokens)    
15-Nov-2022     1.1.2c: #121: rollTables is not iterable (broke QE)   
28-Mar-2023     1.1.3a: #125: Tokens spawning with 50% opacity (changed what is saved in generateFullExtractedActorTokenData())
3-Apr-2023      1.1.3c: #105: Replace fist icon with crossed-swords to be consistent with Combat Tracker
16-Apr-2023     1.1.4a: #115,#130: Partial fixes: findQuickEncounter() searches for JEPages with embedded QEs
19-Apr-2023     1.1.4b: Fixed #115. improved #130: serializeIntoJournalEntry() was overriding newJournalEntry with present value
20-Apr-2023     1.1.4c: Fixed #122: Running QE from Journal Entry Page note would still put it on the Journal Entry map note; 
                run() Defer checking for journalEntryMapNote and then add findMapNoteForJE to check both JE and possibly parent (if it was a JEPage)
21-Apr-2023     1.1.4d: Fixed #130: findQuickEncounter() now does a cascade of checks: open QE, open/displayed Journal Page Sheet, then Journal Entry Page currently displayed in the JE
                Also changed to pass back JE rather than sheet, and QuickEncounter.link() changed accordingly
29-May-2023     1.1.5b: Changed isFoundryV10Plus to isFoundryV10PlusPlus (to support checks for Foundry V11)                
                1.1.5c: async run(): For Foundry v10+, switch back to canvas.tiles.activate()
                1.1.5e: Fixed #135: generateFullExtractedActorTokenData() now rounds random coordinates (to avoid a Model Validation error)
                1.1.5f: Fixed deprecation warning for mapNote.data
3-Jul-2023      1.2.0a: Milestone 1.2
8-Aug-2023      1.2.0b: Issue 123: Automatically add Player Tokens to Combat Tracker - add option    
16-Aug-2023     1.2.0d: Removed "All" option because I don't know what it means (it would imply creating tokens for all players who weren't already in the scene) 
3-Oct-2023      1.2.1c: Fixed #139: Changed code for "Add Player Tokens option Logged In" - thanks "DrMcCoy"; filter for those tokens with Actor === user.character (their assigned primary character)
21-May2024      1.2.3b: Changed `r.evaluate({aync:false})` to `r.evaluateSync()`(probably will not work however because apparently sync can only be used for deterministic rolls
                1.2.3c: Changed r.evaluate() to async calls because of Roll() changes
                1.2.3d: Added isFoundryV12Plus
28-May-2024     1.2.3f: createFrom: Check for journalEntryPage0 not defined and create 
                1.2.3g: Add text.content to journalEntryPage0 creation ( description of added QE)     
17-Jun-2024     12.1.0c: createCombat(): For Foundry v12 just use TokenDocument.implementation#createCombatants()
                12.1.0d: Replace cls.create() with getDocumentClass("cls").create
19-Jun-2024     12.1.1a: Issue #146:  showTutorialJournalEntry: In Foundry v12 create a Journal Entry Page for the tutorial
*/


import {EncounterNote} from './EncounterNote.js';
import {QESheet} from './QESheet.js';
import {NamedGroups} from './NamedGroups.js';

const deepClone = (val) => (globalThis.foundry?.utils?.deepClone ?? globalThis.foundry?.utils?.duplicate ?? globalThis.duplicate ?? ((x) => JSON.parse(JSON.stringify(x))))(val);
const mergeObject = (...args) => (globalThis.foundry?.utils?.mergeObject ?? globalThis.mergeObject ?? Object.assign)(...args);

export const QE = {
    MODULE_NAME : "quick-encounters",
    MODULE_VERSION : "14.1.7",
    TOKENS_FLAG_KEY : "tokens",
    QE_JSON_FLAG_KEY : "quickEncounter",
    ACTOR : "Actor"
}


//Matches "ndx+/-m" with/without spaces at the beginning of the string
export const dieRollReg = /^([0-9]+\s*d(?:100|20|12|10|[23468])(?:\s*[+-]\s*[0-9]+)*)/i;

export class QuickEncounter {
    constructor(qeData={}) {
        if (!qeData) {return;}
        this.journalEntry = qeData.journalEntry;        //1.0.4j: Preparatory to removing journalEntryId
        this.journalEntryId = qeData.journalEntryId;    //DEPRECATED
        //In v0.6 this contains savedTokensData
        this.extractedActors = qeData.extractedActors;
        //0.7 Now has tiles as well
        this.savedTilesData = qeData.savedTilesData;
        //1.1.1 Basic implementation of Actor RollTables support - should check here whether it's an Actor RollTable
        this.rollTables = qeData.extractedRollTables;
        this.hideQE = null;     //Means it has never been set, so follow the Auto flag
        
        if (this.extractedActors?.length) {
            for (const [i,eActor] of this.extractedActors.entries()) {
                if (!eActor.savedTokensData) {this.extractedActors[i].savedTokensData = [];}
            }
        }
        
        //VERSION 0.5 (or <= 0.6): savedTokens were stored separately
        if (!qeData.qeVersion || qeData.qeVersion < 0.6) {
            if (qeData.savedTokensData) {
                qeData.savedTokensData.forEach(td => {td.isSavedToken = true;})
                //0.6.8 Bug: If you have multiple of the same Actors, this was assocating saved Tokens with both
                //Instead "use up" the savedTokens for Actors of the same ID
                //Create a map of actors to tokens
                let actorToTokensMap = {}
//FIXME: If you have multiple actors, this will reset the map multiple times  - must be a better way to do this                
                //0.8.0e: Was failing with "this.extractedActors not iterable"; non-fatal, but now check to be cleaner               
                if (!this.extractedActors) {return;}
                for (const eActor of this.extractedActors) {
                    actorToTokensMap[eActor.actorID] = qeData.savedTokensData.filter(td => (td.actorId === eActor.actorID));
                }
                //Now repeat the loop and assign the savedTokens
                for (const [i,eActor] of this.extractedActors.entries()) {
                    //If you have a non-numeric numActors (e.g. a dice roll) assign all the savedTokens
                    const numActors = (typeof eActor.numActors === "number") ? eActor.numActors :  actorToTokensMap[eActor.actorID].length;
                    const savedTokensData = actorToTokensMap[eActor.actorID].slice(0, numActors);
                    this.extractedActors[i].savedTokensData = savedTokensData;
                    //And remove this from the map, so that any further Actor will only get what's left
                    //The side-effect will be that if you have too many tokens, you'll lose some
                    actorToTokensMap[eActor.actorID].splice(0,numActors);
                }
              
            }
        }
    }

    async serializeIntoJournalEntry(newJournalEntry=null) {
        /*Handles three possibilities as a form of polymorphism:
        1. newJournalEntry is non-null => update this.journalEntry and the other variables
        2. newJournalEntry is null, but the qe.journalEntry is non-null - update the existing JE
        3. newJournalEntry is null, and qe.journalEntry is null - do nothing
        */
        // 1.0.4j: Save journalEntry so we can avoid serializing the whole object into the JSON
        //1.1.4b: Reversed this test so that newJournalEntry takes precedence (e.g. you're moving it onto Page0 from the JE)
        const qeJournalEntry = newJournalEntry ?? this.journalEntry;
        if (!qeJournalEntry) {return;}
        this.journalEntry = null;   //temporary until after serializing into JE

        //v0.6.1 - store created quickEncounter - but can't store object, so serialize data
        this.qeVersion = QE.MODULE_VERSION;
        //0.7.3 When we've changed the Quick Encounter we want to force showing the QE dialog
        const qeJSON = JSON.stringify(this);
        this.journalEntry = qeJournalEntry;

        qeJournalEntry.showQEOnce = true;   //because we made a change
        await qeJournalEntry?.setFlag(QE.MODULE_NAME, QE.QE_JSON_FLAG_KEY, qeJSON);
    }

    static deserializeFromJournalEntry(journalEntry) {
        //1.0.4e: Check for null journalEntry because we're removing the extractQuickEncounterFromJE
        if (!journalEntry) {return null;}
        let quickEncounter = new QuickEncounter();  //makes sure it has functions etc.
        let qeJSON = journalEntry?.getFlag(QE.MODULE_NAME, QE.QE_JSON_FLAG_KEY);
        if (qeJSON) try {
            const quickEncounterFromData = JSON.parse(qeJSON);
            quickEncounter = mergeObject(quickEncounter, quickEncounterFromData);
            //v0.6.1: Backwards compatibility - set the isSavedToken flag
            quickEncounter.extractedActors?.forEach(eActor => {
                eActor.savedTokensData?.forEach(td => {td.isSavedToken = true;});
            });

        } catch {
            console.log(`Invalid JSON: ${qeJSON}`);
        }
        //1.0.4j: Record journalEntry in preparation to eliminating lookup via journalEntryId
        quickEncounter.journalEntry = journalEntry;

        //quickEncounter will ALWAYS be non-null, but we want to make sure it has real data
        //0.7.0b Check now that either extractedActors or savedTiles is non-null
        //1.0.5f If this has isMigratedToV10 then it's a JE-level one that's been copied to the JournalEntryPage0
        if (quickEncounter.isMigratedToV10 || (!quickEncounter.extractedActors && !quickEncounter.savedTilesData)) {
            quickEncounter = null;
        }
        return quickEncounter;
    }
    update(newQEData) {
        mergeObject(this, newQEData);
        //Update into Journal Entry
        this.serializeIntoJournalEntry();
    }
    async remove(qeJournalEntry) {
        //DEPRECATED: Shouldn't need to pass this from QESheet
        await qeJournalEntry?.setFlag(QE.MODULE_NAME, QE.QE_JSON_FLAG_KEY, null);
    }

    checkAndFixOriginalNoteData(clickedNote) {
        //0.6.13: If originalNoteData is not set, we try to recover it from savedTokens
        if (!clickedNote || this.originalNoteData || !this.extractedActors?.length) {return false;}
        const noteDoc = clickedNote.document ?? clickedNote.data ?? clickedNote;
        if (noteDoc?.x === undefined || noteDoc?.y === undefined) {return false;}
        for (const eActor of this.extractedActors) {
            for (const std of (eActor.savedTokensData ?? [])) {
                if ((std.x === noteDoc.x) && (std.y === noteDoc.y)) {
                    this.originalNoteData = typeof noteDoc.toObject === "function" ? noteDoc.toObject() : {...noteDoc};
                    return true;    //yes we were able to fix - serialize
                }
            }
        }
        return false;
    }


    static init() {
        game.settings.register(QE.MODULE_NAME, "quickEncountersVersion", {
            name: "Quick Encounters Version",
            hint: "",
            scope: "system",
            config: false,
            default: QE.MODULE_VERSION,
            type: String
        });
        game.settings.register(QE.MODULE_NAME, "freezeCapturedTokens", {
            name: "QE.FreezeCapturedTokens.NAME",
            hint: "QE.FreezeCapturedTokens.HINT",
            scope: "world",
            config: true,
            default: true,
            type: Boolean
        });
        game.settings.register(QE.MODULE_NAME, "showQEAutomatically", {
            name: "QE.Setting.ShowQEAutomatically.NAME",
            hint: "QE.Setting.ShowQEAutomatically.HINT",
            scope: "world",
            config: true,
            default: true,
            type: Boolean
        });
        game.settings.register(QE.MODULE_NAME, "defaultQEFolder", {
            name: "QE.Setting.DefaultQEFolder.NAME",
            hint: "QE.Setting.DefaultQEFolder.HINT",
            scope: "world",
            config: true,
            default: null,
            type: String
        });
       game.settings.register(QE.MODULE_NAME, "displayXPAfterCombat", {
            name: "QE.DisplayXPAfterCombat.NAME",
            hint: "QE.DisplayXPAfterCombat.HINT",
            scope: "world",
            config: true,
            visible: ["dnd5e", "ose"].includes(game.system.id),
            default: true,
            type: Boolean
        });
        //v0.9.0 Delete tokens by default after the Add/Link
        game.settings.register(QE.MODULE_NAME, "deleteTokensAfterAdd", {
            name: "QE.Setting.DeleteTokensAfterAdd.NAME",
            hint: "QE.Setting.DeleteTokensAfterAdd.HINT",
            scope: "world",
            config: true,
            default: true,
            type: Boolean
        });
        //v0.9.0 Show Delete Hostile Tokens Dialog after Combat
        game.settings.register(QE.MODULE_NAME, "showDeleteTokensDialogAfterCombat", {
            name: "QE.Setting.ShowDeleteTokensDialogAfterCombat.NAME",
            hint: "QE.Setting.ShowDeleteTokensDialogAfterCombat.HINT",
            scope: "world",
            config: true,
            default: true,
            type: Boolean
        });
        //v0.9.3 Show Add to Combat Tracker checkboxes in QE dialog
        game.settings.register(QE.MODULE_NAME, "showAddToCombatTrackerCheckbox", {
            name: "QE.Setting.ShowAddToCombatTrackerCheckbox.NAME",
            hint: "QE.Setting.ShowAddToCombatTrackerCheckbox.HINT",
            scope: "world",
            config: true,
            default: false,
            type: Boolean
        });
        //v1.0. Check for Instant Encounters when you drag a JE to the Scene to create a Note
        game.settings.register(QE.MODULE_NAME, "checkForInstantEncounter", {
            name: "QE.Setting.CheckInstantEncounter.NAME",
            hint: "QE.Setting.CheckInstantEncounter.HINT",
            scope: "world",
            config: true,
            default: false,
            type: Boolean
        });
        //v1.1.1 Extract Actor RollTables into QEs
        game.settings.register(QE.MODULE_NAME, "extractActorRollTables", {
            name: "QE.Setting.ExtractActorRollTables.NAME",
            hint: "QE.Setting.ExtractActorRollTables.HINT",
            scope: "world",
            config: true,
            default: false,
            type: Boolean
        });
        //v1.2.0 Automatically add player tokens to Combat Tracker
        game.settings.register(QE.MODULE_NAME, "addPlayerTokensToCT", {
            name: "QE.Setting.AddPlayerTokensToCombatTracker.NAME",
            hint: "QE.Setting.AddPlayerTokensToCombatTracker.HINT",
            scope: "world",
            config: true,
            type: String,
            choices: {
                "no":"QE.Setting.AddPlayerTokensToCombatTracker.OPTION.No",
                "inScene" : "QE.Setting.AddPlayerTokensToCombatTracker.OPTION.InScene", 
                "loggedIn": "QE.Setting.AddPlayerTokensToCombatTracker.OPTION.LoggedIn"
            },
            default: "no"
        });

        //v14.1.0 Stage B: world setting holding reusable named groups (managed via our own picker UI)
        NamedGroups.registerSetting();
        //Stage B2: canvas drop hook so a group can be dragged from the picker to an exact spot
        NamedGroups.registerHooks();

        //0.6.13 Initialize which Note you are hovering over
        QuickEncounter.hoveredNote = null;

        //0.9.5 Set the QuickEncounter.isFoundryV8Plus variable for different code-paths
        //If v9, then game.data.version will throw a deprecation warning so test for v9 first
        const releaseGeneration = game.release?.generation ?? game.data?.release?.generation;
        QuickEncounter.isFoundryV8Plus = (releaseGeneration >= 9) || (game.data?.version?.startsWith("0.8"));
        //1.0.3a: For Foundry v10 and 1.1.5b for Foundry 
        QuickEncounter.isFoundryV10Plus = (releaseGeneration >= 10);
        //1.2.3d: For Foundry v12
        QuickEncounter.isFoundryV12Plus = (releaseGeneration >= 12);
        //V14 support fallback
        QuickEncounter.isFoundryV14Plus = (releaseGeneration >= 14);
    }


    static getSceneControlButtons(buttons) {
        if (!game.user.isGM) {return;}

        // v12 passes an array of controls whose `.tools` is also an array.
        // v13+ passes an object keyed by control name whose `.tools` is also
        // an object keyed by tool name, requires an `order`, and uses
        // `onChange` instead of `onClick`. Detect and add the tool the right
        // way for each layout.
        const controlsIsArray = typeof buttons.find === "function";

        const findControl = (...names) => {
            if (controlsIsArray) {
                return buttons.find(b => names.includes(b.name));
            }
            for (const name of names) {
                if (buttons[name]) {return buttons[name];}
            }
            return undefined;
        };

        const addLinkEncounterTool = (control) => {
            if (!control) {return;}
            //1.1.3c Issue 105: Replace raised-fist with crossed-swords to be consistent with CT
            const tool = {
                name: "linkEncounter",
                title: game.i18n.localize("QE.CreateQuickEncounter.BUTTON"),
                icon: QuickEncounter.isFoundryV14Plus ? "fa-solid fa-hand-fist" : "fa-solid fa-swords",
                toggle: false,
                button: true,
                visible: game.user.isGM
            };
            if (Array.isArray(control.tools)) {
                // v12: tools is an array, callback is onClick
                tool.onClick = event => QuickEncounter.runAddOrCreate(event);
                control.tools.push(tool);
            } else {
                // v13+: tools is an object keyed by name, ordered, callback is onChange
                tool.order = Object.keys(control.tools).length;
                tool.onChange = (event) => QuickEncounter.runAddOrCreate(event);
                control.tools[tool.name] = tool;
            }
        };

        addLinkEncounterTool(findControl("token", "tokens"));
        addLinkEncounterTool(findControl("tiles", "tile"));

        //v14.1.0 Stage B: tool to open the reusable Named Groups picker (token controls only)
        const addNamedGroupsTool = (control) => {
            if (!control) {return;}
            const tool = {
                name: "namedGroups",
                title: game.i18n.localize("QE.NamedGroups.Picker.TITLE"),
                icon: "fa-solid fa-users",
                toggle: false,
                button: true,
                visible: game.user.isGM
            };
            if (Array.isArray(control.tools)) {
                tool.onClick = () => NamedGroups.openPicker();
                control.tools.push(tool);
            } else {
                tool.order = Object.keys(control.tools).length;
                tool.onChange = () => NamedGroups.openPicker();
                control.tools[tool.name] = tool;
            }
        };
        addNamedGroupsTool(findControl("token", "tokens"));
    }


    static onRenderTokenHUD(app, html, data) {
        if (!game.user?.isGM) return;
        const root = html?.[0] ?? html;
        const rightCol = root?.querySelector?.(".right");
        if (!rightCol || rightCol.querySelector(".qe-token-hud-btn")) return;

        const label = game.i18n.localize("QE.CreateQuickEncounter.BUTTON");
        const button = rightCol.ownerDocument.createElement("div");
        button.className = "control-icon qe-token-hud-btn";
        button.setAttribute("data-tooltip", label);
        button.setAttribute("aria-label", label);
        button.innerHTML = `<i class="fa-solid fa-hand-fist"></i>`;
        button.addEventListener("click", (event) => {
            event.preventDefault();
            QuickEncounter.runAddOrCreate(event);
        });
        rightCol.appendChild(button);
    }

    //v14: Run a Quick Encounter directly when its Map Note is double-clicked (see libWrapper on
    //Note#_onClickLeft2). Supports both serialized QE flags (Method 1) and embedded @UUID[Actor.<id>]
    //links in room journal pages (Method 2), whether the journal sheet is open or closed.
    static quickEncounterFromNote(note) {
        if (!note) {return null;}
        const candidates = [];
        if (note.page) {candidates.push(note.page);}
        const entry = note.entry ?? note.page?.parent ?? note.document?.entry;
        if (entry) {
            candidates.push(entry);
            if (entry.pages) {candidates.push(...entry.pages);}
        }
        for (const doc of candidates) {
            const qe = QuickEncounter.extractQuickEncounterFromJEOrEmbedded(doc);
            if (qe?.journalEntry) {
                //Remember which Note was clicked so run() places tokens around the correct position
                qe.journalEntry.clickedNote = note;
                return qe;
            }
        }
        return null;
    }

    static runAddOrCreate(event, clickedQuickEncounter) {
        //Will only have a clickedQuickEncounter when called from the QE dialog with the [Add tokens/tiles] button
        let FRIENDLY_TOKEN_DISPOSITIONS;
        if (QuickEncounter.isFoundryV8Plus) {
            FRIENDLY_TOKEN_DISPOSITIONS = CONST.TOKEN_DISPOSITIONS.FRIENDLY;
        } else {//0.7.x
            FRIENDLY_TOKEN_DISPOSITIONS = TOKEN_DISPOSITIONS.FRIENDLY;
        }
        //Called when you press the Quick Encounters button (crossed-swords) from the sidebar
        //If you are controlling tokens it creates a new Quick Encounter Journal Entry
        //0.6.4: If there's an open Journal Entry it asks if you want to add the tokens to it or run it
        //Method 1: Get the selected tokens and the scene
        //Exclude friendly tokens unless you say yes to the dialog
        //Tokens
        const controlledTokens = Array.from(canvas.tokens?.controlled);
        let controlledNonFriendlyTokens;
        let controlledFriendlyTokens;
        //1.0.4l: .data is deprecated in v10
        if (QuickEncounter.isFoundryV10Plus) {
            controlledNonFriendlyTokens = controlledTokens?.filter(t => t.document.disposition !== FRIENDLY_TOKEN_DISPOSITIONS );
            controlledFriendlyTokens = controlledTokens?.filter(t => t.document.disposition === FRIENDLY_TOKEN_DISPOSITIONS );
        } else {
            controlledNonFriendlyTokens = controlledTokens?.filter(t => t.data?.disposition !== FRIENDLY_TOKEN_DISPOSITIONS );
            controlledFriendlyTokens = controlledTokens?.filter(t => t.data?.disposition === FRIENDLY_TOKEN_DISPOSITIONS );
        }

        //Tiles
        //0.7.0b: Capture controlled tiles (will be one or the other of foreground or background, not both)
        //0.9.6b: Switch to using canvas.foreground and canvas.background because Tile.layer doesn't exist in Foundry 9
        //1.0.4l: Foundry v10 has controlled array like tokens
        let controlledTiles;
        if (QuickEncounter.isFoundryV10Plus) {
            controlledTiles = Array.from(canvas.tiles?.controlled); 
        } else {
            controlledTiles = Array.from(canvas.foreground.controlled);
            controlledTiles = controlledTiles.concat(Array.from(canvas.background.controlled));
        }

        let controlledAssets;
        //v0.6.1 If you have both controlledNonFriendly tokens AND an open Quick Encounter, ask if you want to add to it
        //0.7.0 Add tiles; can't have both simultaneously because you have to switch tools in the Control pallette to select tiles
        if (controlledTokens?.length || controlledTiles?.length) {
            controlledAssets = {
                tokens: controlledTokens, 
                tiles : controlledTiles
            }
        }

        //1.0.5a, If clickedQuickEncounter is set, then just Add any controlled tokens/tiles to it
        if (clickedQuickEncounter) {
            if (controlledAssets) {
                clickedQuickEncounter.add(controlledAssets);
            } else {
                //No controlled Assets, so pop-up an alert saying so
                ui.notifications.warn(game.i18n.localize("QE.Notification.SelectTokensOrTiles.WARN"));
            }
        } else if (controlledAssets) {
            //See if the open QE method works
            //0.9.1a: (from ironmonk88) Pass this so we can check for Monk's Enhanced Journal 
            //1.1.4c: Return JournalEntry or JournalEntryPage instead of Sheet
            const candidateJEorQE = QuickEncounter.findQuickEncounter.call(this); 
            const openQuickEncounter = (candidateJEorQE instanceof QuickEncounter ) ? candidateJEorQE : null;
            const openJournalEntry = (  (candidateJEorQE instanceof JournalEntry ) || 
                                        (QuickEncounter.isFoundryV10Plus && (candidateJEorQE instanceof JournalEntryPage))
                                    ) ? candidateJEorQE : null;

            //Existing Quick Encounter: Ask whether to run, add new assets, or create one from scratch
            if (openQuickEncounter) {
                Dialog3.buttons3({
                    title: game.i18n.localize("QE.AddToQuickEncounter.TITLE"),
                    content: game.i18n.localize("QE.AddToQuickEncounter.CONTENT"),
                    button1cb: () => {openQuickEncounter.run(event);},
                    button2cb: () => {openQuickEncounter.add(controlledAssets)},
                    button3cb: () => {QuickEncounter.createFrom(controlledAssets)},
                    buttonLabels : ["QE.AddToQuickEncounter.RUN",  "QE.AddToQuickEncounter.ADD",  "QE.AddToQuickEncounter.CREATE"]
                });
            } else if (openJournalEntry) {
                //Existing Journal Entry, ask if you want to create a Quick Encounter out of it
                Dialog3.buttons3({
                    title: game.i18n.localize("QE.LinkToQuickEncounter.TITLE"),
                    content: game.i18n.localize("QE.LinkToQuickEncounter.CONTENT"),
                    button1cb: () => {QuickEncounter.link(openJournalEntry,controlledAssets)},
                    button2cb: () => {QuickEncounter.createFrom(controlledAssets)},
                    button3cb: null,
                    buttonLabels : ["QE.LinkToQuickEncounter.LINK",  "QE.AddToQuickEncounter.CREATE"]
                });
            } else if (controlledFriendlyTokens?.length) {
                //Check whether you meant to add friendly tokens
                const DialogClass = globalThis.DialogV2 || foundry?.applications?.api?.DialogV2;
                if (DialogClass) {
                    DialogClass.confirm({
                        window: { title: game.i18n.localize("QE.IncludeFriendlies.TITLE") },
                        content: game.i18n.localize("QE.IncludeFriendlies.CONTENT"),
                        classes: ["ose", "dialog"],
                        position: { width: 400, height: "auto" }
                    }).then(confirmed => {
                        if (confirmed) {
                            QuickEncounter.createFrom(controlledAssets);
                        } else {
                            controlledAssets.tokens = controlledNonFriendlyTokens;
                            if (controlledNonFriendlyTokens?.length) {QuickEncounter.createFrom(controlledAssets);}
                        }
                    });
                } else {
                    BaseDialog.confirm({
                      title: game.i18n.localize("QE.IncludeFriendlies.TITLE"),
                      content: game.i18n.localize("QE.IncludeFriendlies.CONTENT"),
                      yes: () => {QuickEncounter.createFrom(controlledAssets)},
                      no: () => {
                          controlledAssets.tokens = controlledNonFriendlyTokens;
                          if (controlledNonFriendlyTokens?.length) {QuickEncounter.createFrom(controlledAssets);}
                      }
                    });
                }
            } else {
                QuickEncounter.createFrom(controlledAssets);
            }
        } else {
            //No selected tokens/tiles or open Journal Entry => show/reshow the Tutorial
            QuickEncounter.showTutorialJournalEntry();
        }
    }//end static runAddOrCreate()

    /* Method 1: createFromTokens
    * Delete the controlled (selected) tokens and record their tokenData in a created Journal Entry
    * Also embed Actors they represent (for clarity)
    **/
    static async createFrom(controlledAssets) {
        //Seems inelegant - especially since we'd like to update the journalEntry        
        let quickEncounter = QuickEncounter.createQuickEncounterAndAdd(controlledAssets);

        //Create a new JournalEntry - the corresponding map note gets automatically created too
        //0.9.1d Issue #61: Move the Encounter oppnents to the top of the JE
        let content = game.i18n.localize("QE.Instructions.CONTENT1");
        //0.7.0 extractedActors could be null if we have just tiles or other (non-Actor/token assets)
        if (quickEncounter.extractedActors) {
            for (const eActor of quickEncounter.extractedActors) {
                const actor = await QuickEncounter.getActor(eActor);
                const xp = QuickEncounter.getActorXP(actor);
                const xpString = xp ? `(${xp}XP each)`: "";
                content += `<li>${eActor.numActors}@Actor[${actor.id}]{${actor.name}} ${xpString}</li>`;
            }
        }
        content += game.i18n.localize("QE.Instructions.CONTENT2");
        //1.1.0d: Use a default folder if specified - show warning if a name is specified but not found
        const defaultFolderName = game.settings.get(QE.MODULE_NAME, "defaultQEFolder");
        const defaultFolder = game.folders?.getName(defaultFolderName);
        if (defaultFolderName && !defaultFolder) {
            ui.notifications.warn(game.i18n.format("QE.Notification.FolderNotFound.WARN",{defaultFolderName : defaultFolderName}));
        }
        const journalData = {
            folder: defaultFolder?.id,
            name:  `Quick Encounter: ${game.scenes?.viewed?.name}`,
            content: content,
            type: "encounter",
            types: "base"
        }
        //0.9.2a: Per ironmonk88, activate:false tells Enhanced Journals to not pop up the new JE yet (because there's a sheet render below)
        let journalEntry = QuickEncounter.isFoundryV12Plus ? await getDocumentClass("JournalEntry").create(journalData, {activate: false}) : await JournalEntry.create(journalData, {activate: false});
        let qeJournalEntry = journalEntry; //the Journal Entry or JournalEntryPage we will store the QE with
        //1.0.4l: In Foundry v10, we want to make this the first JournalEntryPage
        if (QuickEncounter.isFoundryV10Plus) {
            //1.2.3f: In v10 and v11 there was a default page0; that doesn't seem to be true in v12
            let journalEntryPage0 = journalEntry.pages?.values()?.next()?.value;
            if (QuickEncounter.isFoundryV12Plus && !journalEntryPage0) {
                const journalEntryData = {
                    name: journalEntry.name,
                    sort: 100000,
                    type: "text",
                    text: {
                        content: content,
                        format: CONST.JOURNAL_ENTRY_PAGE_FORMATS.HTML}
                }
                //Issue #144: Should use getDocumentClass instead of class names directly
                journalEntryPage0 = await getDocumentClass("JournalEntryPage").create(journalEntryData, {parent: journalEntry, pack: null, renderSheet:false });
            }
            if (journalEntryPage0) {qeJournalEntry = journalEntryPage0;}
        }

//REFACTOR: Individual property setting and order is fragile        
        quickEncounter.serializeIntoJournalEntry(qeJournalEntry);
        //And create the Map Note - needs journalEntry.id to be set already
        const newNote = await EncounterNote.place(quickEncounter);
        //0.6.13: Record the Map Note data because we will use it to distinguish between the original and copied Scene Notes
        const newNoteDoc = newNote?.document ?? newNote;
        quickEncounter.originalNoteData = typeof newNoteDoc?.toObject === "function"
            ? newNoteDoc.toObject()
            : (newNoteDoc?.data ?? null);
        
        //v0.6.1k Update the created/changed QuickEncounter into the Journal Entry
        await quickEncounter.serializeIntoJournalEntry(qeJournalEntry);

        //v0.6.3: Show the Journal Sheet last so it can see the Map Note
        if (journalEntry?.sheet) {
            journalEntry.sheet.render(QuickEncounter.isFoundryV14Plus ? {force: true} : true);
        } else {
            const ejSheet = new JournalSheet(journalEntry);
            ejSheet.render(true);
        }
    }


    static createQuickEncounterAndAdd(controlledAssets) {
        let quickEncounter = new QuickEncounter();    //empty QuickEncounter   
        quickEncounter.add(controlledAssets);     //This will also update extractedActors etc.
        return quickEncounter;
    }

    static link(openJournalEntry, controlledAssets) {
        let quickEncounter = QuickEncounter.createQuickEncounterAndAdd(controlledAssets);
        //FIXME: add() already calls serializeIntoJournalEntry(), but here we are updating with the source journalEntry
        quickEncounter.serializeIntoJournalEntry(openJournalEntry);
        //1.1.4 If the sheet is showing, then re-render
        const targetSheet = openJournalEntry?.sheet ?? openJournalEntry?.parent?.sheet;
        if (targetSheet) {
            targetSheet.render(QuickEncounter.isFoundryV14Plus ? {force: true} : true);
        }
    }


    async add(controlledAssets) {
        const controlledTokens = controlledAssets?.tokens;
        const controlledTiles = controlledAssets?.tiles;
        //Either tokens or tiles should be present
        if (!controlledTokens?.length && !controlledTiles?.length) return;

        //0.7.0 Either tokens or tiles are present, but not both (for now) - but we won't depend on this always being true
        if (controlledTokens?.length) {
            //0.6.2: If we don't already have coords, then use the tokens we just added
            //0.7.0d: Set QE coords (where tokens are generated around)
            if (!this.coords) {
                if (QuickEncounter.isFoundryV10Plus) {
                    this.coords = {x: controlledTokens[0].document.x, y: controlledTokens[0].document.y}
                } else {
                    this.coords = {x: controlledTokens[0].data.x, y: controlledTokens[0].data.y}
                }
            }
            this.addTokens(controlledTokens);
        }
        if (controlledTiles?.length) {
            //0.7.0d: Set QE coords if not already set
            if (!this.coords) {
                if (QuickEncounter.isFoundryV10Plus) {
                    this.coords = {x: controlledTiles[0].document.x, y: controlledTiles[0].document.y}
                } else {
                    this.coords = {x: controlledTiles[0].data.x, y: controlledTiles[0].data.y}
                }
            }
            this.addTiles(controlledTiles);

        }
        //v0.6.1k Update the created/changed QuickEncounter into the Journal Entry
        this.serializeIntoJournalEntry();
    }


    addTokens(controlledTokens) {
        if (!controlledTokens) return;

        //Add the new tokens to the existing ones (or creates new ones)
        //Use tokenData because tokens is too deep to store in flags
        let controlledTokensData;
        if (QuickEncounter.isFoundryV10Plus) {
            //1.0.4l: "data" replaced by "document" object
            controlledTokensData = controlledTokens.map(ct => {return ct.document.toObject()});
        } else if (QuickEncounter.isFoundryV8Plus) {
            //0.8.3c: Use the toObject() function to get a shallow copy (without prototypes) of controlledTokens.data
            controlledTokensData = controlledTokens.map(ct => {return ct.data.toObject()});
        } else { //Foundry 0.6.x or 0.7.x
            controlledTokensData = controlledTokens.map(ct => { return ct.data});
        }
        //TODO: Is this necessary, or could we just remove controlledTokensData?
        const newSavedTokensData = deepClone(controlledTokensData);

        //Find set of distinct actors - some/all of these may be new if the addTokens is being called from create
        let tokenActorIds = new Set();
        for (const tokenData of newSavedTokensData) {
            tokenActorIds.add(tokenData.actorId);
        }

        //And compare against the saved list of Actors to adjust numbers if necessary
        //v0.6.8 Allow for more than one instance of the Actor in the list (must have been originally created from a Journal Entry)
        for (const tokenActorId of tokenActorIds) {
            const tokensData = newSavedTokensData.filter(t => t.actorId === tokenActorId);

            //v0.6.8: Could be more than one instance of an actorId
            const extractedActorsOfThisActorId = this.extractedActors?.filter(eActor => eActor.actorID === tokenActorId);

            if (extractedActorsOfThisActorId?.length) {
                //We found this Actor - allocate the saved tokens
                for (const [i,eActor] of extractedActorsOfThisActorId.entries()) {
                    if (typeof eActor.numActors === "number") {
                        //Option 2: Add as many tokens as we need
                        const numNeededTokens = eActor.numActors - eActor.savedTokensData.length;
                        if (numNeededTokens > 0) {
                            //Note that we have to check min() because the weird behavior is that splice doesn't delete if numNeededTokens>length
                            const tokensDataToTransfer = tokensData.splice(0, Math.min(numNeededTokens,tokensData.length));
                            extractedActorsOfThisActorId[i].savedTokensData = eActor.savedTokensData.concat(tokensDataToTransfer);                            
                        }
                    } else {
                        //In this case the numActors is a diceroll, so we don't change numActors but assign all the tokens
                        //FIXME: Should just fill out to the maxRoll
                        extractedActorsOfThisActorId[i].savedTokensData = eActor.savedTokensData.concat(tokensData);
                        //v0.6.11 - was allocating here and then doing it again below
                        tokensData.length = 0;
                    }
                }//end for 
                //v0.6.9: If there are addedTokensData left over, add them to the 0th element and increase the numActors
                if (tokensData.length) {
                    //Should have savedTokensData already 
                    extractedActorsOfThisActorId[0].savedTokensData = extractedActorsOfThisActorId[0].savedTokensData.concat(tokensData);
                    if (typeof extractedActorsOfThisActorId[0].numActors === "number") {
                        extractedActorsOfThisActorId[0].numActors = extractedActorsOfThisActorId[0].savedTokensData.length;
                    }
                }
            } else {
                //Option 1. We don't find this actor - then add a new Actor with ALL of the relevant tokens
                const actor = game.actors.get(tokenActorId);
                const newExtractedActor = {
                    numActors : tokensData.length,
                    dataPackName : null,              //if non-null then this is a Compendium reference
                    actorID : tokenActorId,           //If Compendium sometimes this is the reference
                    name : actor?.name,
                    savedTokensData : tokensData
                }
                //v0.6.4 No longer setting extractedActors=[] in constructor
                if (!this.extractedActors) {this.extractedActors = [];}
                this.extractedActors.push(newExtractedActor);
            }
        }//end for tokenActorIds

        
        //0.9.0g: By default, delete the existing tokens (because they will be replaced) 
        // - but as an option (setting) you can leave the tokens on the map and they will be used instead of being generated
        // (You can still selectively delete them)
        const controlledTokensIds = controlledTokens.map(ct => {return ct.id});
        if (QuickEncounter.isFoundryV8Plus) {//Foundry 0.8.x or 0.9
            //QE v0.9 - if set (the default) , delete the added tokens
            const deleteTokensAfterAdd = game.settings.get(QE.MODULE_NAME, "deleteTokensAfterAdd");
            if (deleteTokensAfterAdd) {
                canvas.scene.deleteEmbeddedDocuments("Token", controlledTokensIds);
            }
        } else {//Foundry 0.7.x
            canvas.tokens.deleteMany(controlledTokensIds);
        }
        
    }//end addTokens()

    addTiles(controlledTiles) {
        if (!controlledTiles) return;
        //Modelled after addTokens

        //Add the new tiles to the existing ones (or creates new ones)
        //Use tilesData because tiles is too deep to store in flags
        //v0.8.2b: Store whether this tile is background (default) or foreground - for Foundry 0.7.x should set ctd.layer="background"    
        let controlledTilesData = controlledTiles.map(ct => {
            let ctd;
            if (QuickEncounter.isFoundryV10Plus && ct.document) {
                ctd = ct.document.toObject();
            } else if (QuickEncounter.isFoundryV8Plus) {
                ctd = ct.data.toObject();
            } else {
                ctd = ct.data;
            }
            ctd.layer = ct.document?.layer?.options?.name ?? "background";
            return ctd;
        });

        if (!this.savedTilesData) {this.savedTilesData = [];}
        this.savedTilesData = this.savedTilesData.concat(deepClone(controlledTilesData));

        //Delete the existing tokens (because they will be replaced)
        const controlledTilesIds = controlledTiles.map(ct => {return ct.id});
        if (QuickEncounter.isFoundryV8Plus) {//Foundry 0.8.x
            canvas.scene.deleteEmbeddedDocuments("Tile", controlledTilesIds);
        } else {//Foundry 0.7.x
            canvas.tiles.deleteMany(controlledTilesIds);
        }
    }



    static async showTutorialJournalEntry() {
        //0.5.0: Check if there's an existing open Tutorial
        const existingTutorial = QuickEncounter.findOpenQETutorial();
        if (existingTutorial) {
            existingTutorial.maximize?.();
            existingTutorial.bringToFront?.();
            return;
        }

        //Create a new JournalEntry - with info on how to use Quick Encounters
        const renderTpl = foundry.applications?.handlebars?.renderTemplate ?? renderTemplate;
        const howToUseJournalEntry = await renderTpl('modules/quick-encounters/templates/how-to-use.html');
        const title =  game.i18n.localize("QE.HowToUse.TITLE");
        const content = howToUseJournalEntry;

        const journalData = {
            folder: null,
            name: title,
            content: content,
            type: "encounter",
            types: "base"
        }
        const journalEntry = await getDocumentClass("JournalEntry").create(journalData);

        if (QuickEncounter.isFoundryV12Plus) {
            //v12.1.1: In Foundry v12+ create a Journal Entry Page for the tutorial
            const journalEntryData = {
                name: journalEntry.name,
                sort: 100000,
                type: "text",
                text: {
                    content: content,
                    format: CONST.JOURNAL_ENTRY_PAGE_FORMATS.HTML}                
            }
            await getDocumentClass("JournalEntryPage").create(journalEntryData, {parent: journalEntry, pack: null, renderSheet:false});
        }

        if (journalEntry?.sheet) {
            journalEntry.sheet.render(QuickEncounter.isFoundryV14Plus ? {force: true} : true);
        } else {
            const ejSheet = new JournalSheet(journalEntry);
            ejSheet.render(true);
        }
    }


    /* Method 2: Look through open Windows to find a Journal Entry with Actors and a Map Note
    *
    */
    static findQuickEncounter() {
        //Return either a Quick Encounter, a JournalEntryPage, a JournalEntry, or null (in order of priority)
        //1. Foundry v14+ ApplicationV2 instances (foundry.applications.instances)
        if (globalThis.foundry?.applications?.instances?.size) {
            const v2Apps = Array.from(foundry.applications.instances.values()).filter(w => w?.rendered);
            for (const w of v2Apps) {
                if (w instanceof QESheet && w.object) {return w.object;}
            }
            const V2JournalPageSheet = foundry.applications.sheets?.journal?.JournalEntryPageSheet;
            if (V2JournalPageSheet) {
                for (const w of v2Apps) {
                    if ((w instanceof V2JournalPageSheet) && !w.isView && w.document) {
                        return QuickEncounter.extractQuickEncounterFromJEOrEmbedded(w.document, w.element) ?? w.document;
                    }
                }
            }
            const V2JournalEntrySheet = foundry.applications.sheets?.journal?.JournalEntrySheet;
            if (V2JournalEntrySheet) {
                for (const w of v2Apps) {
                    if (w instanceof V2JournalEntrySheet && w.document) {
                        const activePage = (w.pageId ? w.document.pages?.get(w.pageId) : null)
                            ?? w.document.pages?.values()?.next()?.value;
                        if (activePage) {
                            const pageEl = w.parts?.[activePage.id] ?? w.element;
                            const qe = QuickEncounter.extractQuickEncounterFromJEOrEmbedded(activePage, pageEl);
                            if (qe) {return qe;}
                            return activePage;
                        }
                        const jeQE = QuickEncounter.extractQuickEncounterFromJEOrEmbedded(w.document, w.element);
                        return jeQE ?? w.document;
                    }
                }
            }
        }

        //2. Legacy ApplicationV1 windows (ui.windows)
        if (globalThis.ui?.windows && Object.keys(ui.windows).length !== 0) {
            let openJournalSheet = null;
            if (QuickEncounter.isFoundryV10Plus) {
                for (let w of Object.values(ui.windows)) {
                    if (w instanceof QESheet) {return w.object;}
                }
                if (typeof JournalPageSheet !== "undefined") {
                    for (let w of Object.values(ui.windows)) {
                        if (w instanceof JournalPageSheet) {return w.object;}
                    }
                }
                if (typeof JournalSheet !== "undefined") {
                    for (let w of Object.values(ui.windows)) {
                        if ((w instanceof JournalSheet) && (w.mode === 1)) {
                            const journalEntryPage = w.pageIndex < w.object.pages.size ? Array.from(w.object.pages)[w.pageIndex] : null;
                            if (journalEntryPage) {return journalEntryPage;}
                        }
                    }
                }
            }
            if (typeof JournalSheet !== "undefined") {
                for (let w of (this instanceof JournalSheet ? [this] : Object.values(ui.windows))) {
                    if (w.subsheet) {w = w.subsheet;}
                    if (w instanceof JournalSheet) {
                        openJournalSheet = w;
                        const quickEncounter = QuickEncounter.extractQuickEncounter(w);
                        if (quickEncounter) {return quickEncounter;}
                    }
                    if (openJournalSheet) {return openJournalSheet.object;}
                }
            }
        }
        return null;    
    }

    static findOpenQETutorial() {
        const tutorialTitle = game.i18n.localize("QE.HowToUse.TITLE");
        if (globalThis.foundry?.applications?.instances?.size) {
            const V2JournalEntrySheet = foundry.applications.sheets?.journal?.JournalEntrySheet;
            for (const w of foundry.applications.instances.values()) {
                if (w?.rendered && (!V2JournalEntrySheet || (w instanceof V2JournalEntrySheet))) {
                    if (w.document?.name === tutorialTitle) {
                        return w;
                    }
                }
            }
        }
        if (!globalThis.ui?.windows || Object.keys(ui.windows).length === 0) {return null;}
        let qeTutorial = null;
        if (typeof JournalSheet !== "undefined") {
            for (let w of Object.values(ui.windows)) {
                if (w instanceof JournalSheet) {
                    const journalEntry = w.object;
                    if (journalEntry && (journalEntry.name === tutorialTitle)) {
                        qeTutorial = w;
                        break;
                    }
                }
            }
        }
        return qeTutorial;
    }



    static extractQuickEncounter(journalSheet, htmlElements) {
        const journalEntry = journalSheet?.document ?? journalSheet?.object;
        return QuickEncounter.extractQuickEncounterFromJEOrEmbedded(journalEntry, htmlElements ?? journalSheet?.element);
    }

    static extractQuickEncounterFromJEOrEmbedded(journalEntry, htmlElements) {
        //1.0.4: This should always be called with the correct JE or JEPage, except for when you are dropping a Note (and in that case it's called twice)
        if (!journalEntry) {return null;}

        let quickEncounter = QuickEncounter.deserializeFromJournalEntry(journalEntry);
        if (!quickEncounter) {
            quickEncounter = QuickEncounter.extractQuickEncounterFromEmbedded(journalEntry, htmlElements);
        }
        return quickEncounter;
    }

    static extractQuickEncounterFromEmbedded(journalEntry, htmlElements) {
        if (!journalEntry) {return null;}
        let quickEncounter;

        const computedHtmlElements = htmlElements ?? journalEntry?.sheet?.element ?? null;

        let extractedActors = [];
        let extractedRollTables = [];
        if (computedHtmlElements) {
            ({extractedActors, extractedRollTables} = QuickEncounter.extractFromEmbedded(computedHtmlElements));
        }
        //Fallback for closed JournalEntry / JournalEntryPage (e.g. canvas drag-drop or Map Note double-click before opening sheet)
        if (!extractedActors.length && !extractedRollTables.length) {
            const rawText = journalEntry?.text?.content ?? journalEntry?.content ?? "";
            if (typeof rawText === "string" && rawText.length > 0) {
                ({extractedActors, extractedRollTables} = QuickEncounter.extractFromRawText(rawText));
            }
        }

        const savedTokensData = journalEntry.getFlag?.(QE.MODULE_NAME, QE.TOKENS_FLAG_KEY);
        savedTokensData?.forEach(td => {td.isSavedToken = true;});

        if ((extractedActors && extractedActors.length) || (savedTokensData && savedTokensData.length) || (extractedRollTables && extractedRollTables.length)) {
            const qeData = {
                qeVersion : 0.5,
                journalEntry : journalEntry,
                journalEntryId : journalEntry.id,
                extractedActors : extractedActors,
                savedTokensData : savedTokensData,
                extractedRollTables : extractedRollTables
            };
            quickEncounter = new QuickEncounter(qeData);
        }
        return quickEncounter;
    }

    static _parseLeadingMultiplier(prefixText) {
        if (!prefixText) {return 1;}
        // Check for inline roll syntax [[/r 1d6+1]] or [[1d6]] right before the link
        const inlineRollMatch = prefixText.match(/\[\[(?:\/r(?:oll)?\s+)?([^\]]+)\]\]\s*(?:x\s*)?$/i);
        if (inlineRollMatch) {
            const formula = inlineRollMatch[1].trim();
            const rollMatch = formula.match(dieRollReg);
            if (rollMatch) {return rollMatch[0];}
            const parsedInt = parseInt(formula, 10);
            if (!Number.isNaN(parsedInt) && parsedInt > 0) {return parsedInt;}
        }
        const stripped = prefixText.replace(/<[^>]*>/g, " ");
        const dieMatch = stripped.trim().match(/([0-9]+\s*d(?:100|20|12|10|[23468])(?:\s*[+-]\s*[0-9]+)*)\s*(?:x\s*)?$/i);
        if (dieMatch) {
            return dieMatch[1].trim();
        }
        const intMatch = stripped.match(/([0-9]+)[^0-9]*$/);
        if (intMatch) {
            const parsed = parseInt(intMatch[1], 10);
            return (!Number.isNaN(parsed) && parsed > 0) ? parsed : 1;
        }
        return 1;
    }

    static extractFromRawText(rawText) {
        const extractedActors = [];
        const extractedRollTables = [];
        if (typeof rawText !== "string" || !rawText) {
            return {extractedActors, extractedRollTables};
        }
        const extractActorRollTables = Boolean(globalThis.game?.settings?.get?.(QE.MODULE_NAME, "extractActorRollTables"));
        // Match @UUID[...]{Label} as well as legacy @Actor[id]{Label} / @Compendium[pack.id]{Label}
        const linkRegex = /@(UUID|Actor|RollTable|Compendium)\[([^\]]+)\](?:\{([^}]*)\})?/g;
        let lastIndex = 0;
        let match;
        while ((match = linkRegex.exec(rawText)) !== null) {
            const [, directive, target, rawLabel] = match;
            const segment = rawText.slice(lastIndex, match.index);
            // Restrict multiplier lookback to the current line / list item
            const linePrefix = segment.split(/\r?\n|<br\s*\/?>|<\/p>|<\/li>/i).pop() ?? "";
            const multiplier = QuickEncounter._parseLeadingMultiplier(linePrefix);
            lastIndex = linkRegex.lastIndex;

            let docType = null;
            let docId = null;
            let dataPackName = null;

            if (directive === "Actor") {
                docType = QE.ACTOR;
                docId = target.trim();
            } else if (directive === "RollTable") {
                docType = "RollTable";
                docId = target.trim();
            } else if (directive === "Compendium") {
                const parts = target.trim().split(".");
                docId = parts.pop();
                if (parts[parts.length - 1] === "Actor" || parts[parts.length - 1] === "RollTable") {
                    docType = parts.pop();
                }
                dataPackName = parts.join(".");
                if (!docType) {
                    const pack = globalThis.game?.packs?.get?.(dataPackName);
                    docType = pack?.documentName ?? null;
                }
            } else if (directive === "UUID") {
                const trimmed = target.trim();
                if (trimmed.startsWith("Actor.")) {
                    docType = QE.ACTOR;
                    docId = trimmed.slice("Actor.".length);
                } else if (trimmed.startsWith("RollTable.")) {
                    docType = "RollTable";
                    docId = trimmed.slice("RollTable.".length);
                } else if (trimmed.startsWith("Compendium.")) {
                    const rest = trimmed.slice("Compendium.".length);
                    const parts = rest.split(".");
                    docId = parts.pop();
                    const maybeType = parts[parts.length - 1];
                    if (["Actor", "Item", "JournalEntry", "RollTable", "Scene", "Macro"].includes(maybeType)) {
                        docType = parts.pop();
                        dataPackName = parts.join(".");
                    } else {
                        dataPackName = parts.join(".");
                        const pack = globalThis.game?.packs?.get?.(dataPackName);
                        docType = pack?.documentName ?? null;
                    }
                }
            }

            const label = (rawLabel ?? "").trim() || globalThis.game?.actors?.get?.(docId)?.name || docId;
            if (docType === QE.ACTOR && docId) {
                extractedActors.push({
                    numActors: multiplier || 1,
                    dataPackName: dataPackName || null,
                    actorID: docId,
                    name: label
                });
            } else if (extractActorRollTables && docType === "RollTable" && docId && !dataPackName) {
                extractedRollTables.push({
                    numActors: multiplier || 1,
                    rollTableId: docId,
                    name: label
                });
            }
        }
        return {extractedActors, extractedRollTables};
    }

    static extractFromEmbedded(html) {
        const ACTOR_PERIOD = "Actor.";
        const ROLLTABLE = "RollTable";
        const ROLLTABLE_PERIOD = "RollTable.";
        const extractActorRollTables = Boolean(globalThis.game?.settings?.get?.(QE.MODULE_NAME, "extractActorRollTables"));

        let searchTerms = {
            class : ".entity-link",
            dataType : "data-entity",
            dataID : "data-id"
        };
        if (QuickEncounter.isFoundryV10Plus) {
            searchTerms = {
                class : ".content-link",
                dataType : "data-type",
                dataID : "data-uuid"
            };
        }

        const extractedActors = [];
        const extractedRollTables = [];
        const INTREG = /([0-9]+)[^0-9]*$/;

        // Support native HTMLElement, DocumentFragment, or jQuery wrapper safely
        const root = (typeof html?.querySelectorAll === "function")
            ? html
            : (typeof html?.[0]?.querySelectorAll === "function" ? html[0] : null);
        if (!root) {
            return {extractedActors, extractedRollTables};
        }

        const entityLinks = root.querySelectorAll(searchTerms.class);
        if (!entityLinks || !entityLinks.length) {
            return {extractedActors, extractedRollTables};
        }

        for (const el of entityLinks) {
            const dataEntity = el.getAttribute(searchTerms.dataType);
            let dataID = el.getAttribute(searchTerms.dataID) ?? "";
            const explicitId = el.getAttribute("data-id");
            const dataName = (el.textContent ?? "").trim();

            // Inspect previousSibling; if it's whitespace-only and preceded by an inline-roll or bold multiplier
            // (e.g. `[[/r 1d6]] @UUID[...]` or `**3x** @UUID[...]`), inspect previousSibling.previousSibling.
            let prevSibling = el.previousSibling;
            if (prevSibling && prevSibling.nodeType === 3 && !prevSibling.textContent.trim() && prevSibling.previousSibling) {
                prevSibling = prevSibling.previousSibling;
            }

            let multiplier = 1;
            if (prevSibling) {
                if (prevSibling.classList && prevSibling.classList.contains("inline-roll")) {
                    const formulaAttr = prevSibling.getAttribute?.("data-formula") ?? prevSibling.attributes?.["data-formula"]?.value;
                    if (formulaAttr) {
                        multiplier = formulaAttr;
                    } else {
                        const match = (prevSibling.textContent ?? "").match(dieRollReg);
                        multiplier = match ? match[0] : 1;
                    }
                } else {
                    multiplier = QuickEncounter._parseLeadingMultiplier(prevSibling.textContent ?? "");
                }
            }

            const dataPackName = el.getAttribute("data-pack");
            const dataLookup = el.getAttribute("data-lookup");
            const dataPack = dataPackName ? globalThis.game?.packs?.get?.(dataPackName) : null;

            if ((dataEntity === QE.ACTOR) || (dataPack && (dataPack.documentName === QE.ACTOR))) {
                if (dataPackName) {
                    dataID = explicitId || dataID.split(".").pop() || dataLookup;
                } else {
                    dataID = dataID.replace(ACTOR_PERIOD, "") || explicitId || dataLookup;
                }
                extractedActors.push({
                    numActors : multiplier ? multiplier : 1,
                    dataPackName : dataPackName || null,
                    actorID : dataID ? dataID : dataLookup,
                    name : dataName
                });
            } else if (extractActorRollTables && (dataEntity === ROLLTABLE)) {
                dataID = dataID.replace(ROLLTABLE_PERIOD, "") || explicitId;
                extractedRollTables.push({
                    numActors : multiplier ? multiplier : 1,
                    rollTableId : dataID,
                    name: dataName
                });
            }
        }

        return {extractedActors, extractedRollTables};
    }




    /* RUN the Quick Encounter (by using the embedded button or the side button)
        - Recall the saved tokens data
        - Generate additional token data from the number of Actors
        - Create and place the tokens
        - Add them to the Combat Tracker
    */

    async run(event, options={}) {
        //0.4.0 Refactored so that both buttons (embedded or external) come here
        //You open the Journal and press the button
        //- Extract the actors (if any)
        //- Find the encounter location based on the Note position
        //- Create tokens (or use existing ones if they exist)
        //1.0.4j: Get journalEntry from QE property 
        //1.0.4k: Use parent (which is what is saved to the map) if this is JournalEntryPage
        //1.1.4c: Allowing for the possibility that JournalEntryPage is dragged to the map, revert to saving that and check later for Map Note
        const noteJournalEntry = this.journalEntry;
        if (!noteJournalEntry) {return;}

        //Check that we have something stored (actors, tokens, tiles, or rolltable)
        const extractedActors = this.extractedActors;
        const savedTokensData = this.savedTokensData; 
        const savedTilesData = this.savedTilesData;
        const rollTables = this.rollTables;
        //Create tokens from embedded Actors - use saved tokens in their place if you have them
        //0.7.0b Need to have qeJournalEntry plus either Actors, tokens, rolltables, or tiles
        if (!(extractedActors?.length || savedTokensData?.length || savedTilesData?.length || rollTables?.length)) {return;}

        //1.0.1: If this is an Instant Encounter, then we ignore checking for a Map Note and just use the drop coordinates
        if (options?.isInstantEncounter) {
            this.sourceNoteData = {
                _id: null,
                x: options?.qeAnchor?.x,
                y: options?.qeAnchor?.y
            }
        } else {
            //Find the Map Note associated with this Journal Entry (or its parent if that exists) - if none then prompt to create one
            //0.6.13 If we have clickedNote specified we know we're in the right scene, otherwise see where there is one
            let mapNote = noteJournalEntry.clickedNote;
            if (!mapNote) {
                mapNote = await this.findMapNoteForJE(noteJournalEntry);
                if (!mapNote && (noteJournalEntry instanceof JournalEntryPage)) {
                    mapNote = await this.findMapNoteForJE(noteJournalEntry.parent);
                }
            }
            //1.1.5e If the above fails, then we need to offer to create a mapNote and then rerun this
            if (!mapNote) {
                //If there isn't a Map Note on any scene, prompt to create one in the center of the view
                //and then prompt to rerun the Run QE
                EncounterNote.noMapNoteDialog(this, event, options);
                return;
            }
            //1.1.5f: Fix deprecation warning in Foundry v10+
            this.sourceNoteData = QuickEncounter.isFoundryV10Plus ? mapNote?.document : mapNote?.data;
        }

        //v0.6.13 If sourceNote != originalNote, then translate the savedTokens
        //0.7.1 Move shift calculation here (from combineTokenData) so it can be passed to both combineTokenData() and createTiles()
        let shift = {x:0, y:0};
        if ((this.sourceNoteData && this.originalNoteData) && (this.sourceNoteData._id !== this.originalNoteData._id)) {
            shift = {
                x: (this.sourceNoteData.x - this.originalNoteData.x),
                y: (this.sourceNoteData.y - this.originalNoteData.y)
            }
        }

        //1.1.1 If we have rollTables, then roll them to generate additional extractedActors which we add temporarily 
        // (but only to extractedActors not to the property)
        //1.1.2c Issue #121: Check for rollTables
        if (rollTables) {
            for (const rollTable of rollTables) {
                const rollTableObject = game.tables.get(rollTable.rollTableId);
                if (rollTableObject) {
                    const {roll, results} = await rollTableObject.draw({displayChat : false});
                    for (const tableResult of results) {
                        if (tableResult?.documentUuid) {
                            const parsed = globalThis.foundry?.utils?.parseUuid?.(tableResult.documentUuid);
                            let docType = parsed?.type ?? parsed?.documentType ?? null;
                            let actorID = parsed?.id ?? parsed?.documentId ?? null;
                            let dataPackName = null;
                            if (parsed?.collection && parsed.collection !== globalThis.game?.actors) {
                                dataPackName = parsed.collection.metadata?.id ?? parsed.collection.collection ?? null;
                            }
                            if (!docType || !actorID) {
                                const trimmed = String(tableResult.documentUuid).trim();
                                if (trimmed.startsWith("Actor.")) {
                                    docType = QE.ACTOR;
                                    actorID = trimmed.slice("Actor.".length);
                                } else if (trimmed.startsWith("Compendium.")) {
                                    const parts = trimmed.slice("Compendium.".length).split(".");
                                    actorID = parts.pop();
                                    if (parts[parts.length - 1] === "Actor") {
                                        docType = parts.pop();
                                    }
                                    dataPackName = parts.join(".") || null;
                                }
                            }
                            if (docType === QE.ACTOR && actorID) {
                                extractedActors.push({
                                    numActors: rollTable.numActors,
                                    dataPackName,
                                    actorID,
                                    name: tableResult.name || tableResult.description || tableResult.text || ""
                                });
                            }
                        } else if (tableResult?.documentCollection === QE.ACTOR) {
                            extractedActors.push({
                                numActors : rollTable.numActors,
                                dataPackName : null,
                                actorID : tableResult.documentId,
                                name : tableResult.text || tableResult.name || ""
                            });
                        }
                    }
                }
            }
         }

        //0.6.1: createTokenDataFromActors() sets isSavedToken=false
        //0.6.8: Don't return extractedActorTokenData; add it (as generatedTokensData) to the extractedActors
        //v0.6.13 Use this.sourceNote instead of coords
        await this.generateFullExtractedActorTokenData();
        //0.6.8: combineTokenData now puts the combined generated and saved tokens in combinedTokensData on each eActor
        //0.6.13 Compare this.sourceNote with this.originalNote to see if we should translate savedTokens
        this.combineTokenData(shift);

        //Now create the Tokens
        //v0.6.1 If you used Alt-[Run] then pass that
        //v0.6.8 Make createTokens an instance method because it reference extractedActors
        //v14.1.0 Stage B: a deliberately-placed named group should appear visible (like Ctrl-Run),
        //since the GM is dropping known allies/NPCs, not hiding a surprise encounter.
        const tokenOptions = {
            alt : event?.altKey,
            ctrl: event?.ctrlKey || options?.forceVisible
        }
        //0.9.3d: encounterTokens is both created tokens and existing tokens left and not deleted (1.2.0d: including possibly player tokens )
        const encounterTokens = await this.createTokens(tokenOptions);

        //And add them to the Combat Tracker (wait 200ms for drawing to finish)
        //Stage A (friendly groupings): runAsGrouping (from the sheet's "no combat" checkbox, or
        //passed in options) drops the tokens without starting combat. createCombat also self-guards
        //when no token is flagged, but skip the call (and its timeout) outright when grouping.
        const runAsGrouping = options?.runAsGrouping ?? this.runAsGrouping ?? false;
        if (!runAsGrouping) {
            setTimeout(() => {
                QuickEncounter.createCombat(encounterTokens);
            },200);
        }

        if (savedTilesData) {
            await this.createTiles(savedTilesData, shift, options);
        }
    }

    async findMapNoteForJE(journalEntry) {
        if (!journalEntry) {return;}
        //0.6.13 If we have clickedNote specified we know we're in the right scene (the QE was opened by double-clicking the Map Note, rather than from the JE)
        //1.1.5e: Simplify
        if (journalEntry.clickedNote) {return journalEntry.clickedNote;}

        //Otherwise get the correct scene (which might not be the one we're in)
        // Switch to the correct scene if confirmed
        let qeScene = EncounterNote.getEncounterScene(journalEntry);
        //1.1.5e: Removed the creation of a new Map Note here, because we want to check whether the parent has it

        const isPlaced = await EncounterNote.mapNoteIsPlaced(qeScene, journalEntry);
        if (!isPlaced ) {return;}
        //Something is desperately wrong if this is null
        return journalEntry.sceneNote;
    }

    combineTokenData(shift={x:0, y:0}) {
        //v0.5.1 If we have more actors than saved tokens, create more tokens
        //If we have fewer actors than saved tokens, skip some

        //v0.5.0 We will want to re-create tokens that have been saved but otherwise create them from Actors
        //So set a frozen flag on each saved token that doesn't allow further changes (so that saved tokens don't get re-rolled)
        //Setting directly rather than using setFlag because we don't need this saved between sessions
        //v0.5.1 Create both from the embedded Actors and any saved Tokens and then attempt to reconcile
        //First cut: If you have more actors than saved tokens of that actor (including none), then generate
        //If we have no savedTokens, do none of this checking
        //v0.6.1: savedTokensData is stored with each actor
        //v0.6.8: generatedTokensData and the resulting combinedTokensData is now also stored with each actor

        if (this.extractedActors?.length) {
            for (const [indexExtractedActor, ea] of this.extractedActors.entries()) {
                let combinedTokensData = [];
                //generatedTokensData is as many generated tokens as there are numActors; override them with real savedTokens
                if (ea.savedTokensData) {
                    let shiftedTokensData = ea.savedTokensData.map(std => {
                        std.x += shift.x;
                        std.y += shift.y;
                        const matchingToken = game.scenes.viewed.tokens.get(std._id); // returns undefined if not found
                        std.tokenExistsOnScene = (matchingToken !== undefined);
                        return std;
                    });
                    const numExcessActors = ea.generatedTokensData.length -  shiftedTokensData.length;
                    if (numExcessActors >= 0) {
                        //if excessActors > 0 take all of the saved tokens and then as many as necessary from the extracted Actor tokens
                        combinedTokensData =  shiftedTokensData.concat(ea.generatedTokensData.slice(0, numExcessActors));
                    } else if (numExcessActors < 0) {
                        //Take all possible saved tokens up to the number - if it's a dice roll, we rely on it being the max possible
                        combinedTokensData = shiftedTokensData.slice(0, ea.generatedTokensData.length);
                    }
                } else {
                    //No saved tokens - just use the Actor data
                    combinedTokensData = ea.generatedTokensData;
                }
                this.extractedActors[indexExtractedActor].combinedTokensData = combinedTokensData;
            }
        }
    }




    static async getNumActors(extractedActor, options={}) {
        //Get the number of actors including rolling if options.rollRandom=true
        let multiplier = extractedActor.numActors;
        //If numActors didn't/doesn't convert then just create 1 token
        let numActors = 1;

        if (multiplier) {
            if (typeof multiplier === "number") {
                numActors = multiplier;
            } else if ((typeof multiplier === "string") && Roll.validate(multiplier)) {
                //v0.6.4: if options.rollType="full", then roll randomly; if ="template" then compute max
                //v0.6: Pass the multiplier to the roll formula, which allows for a digit or a formula
                let r= new Roll(multiplier);
                if (options?.rollType === "full") {
                    //1.2.3c: Change to await call because of effects of Roll() now having to be called async
                    await r.evaluate();
                } else {//template or other
                    //1.2.3c: Change to await call because of effects of Roll() now having to be called async
                    await r.evaluate({minimize: false, maximize: true});
                }
                numActors = r.total ? r.total : 1;
            } 
        }

        return numActors;
    }

    
    static async getActor(eActor) {
        //Could be from Actors or Compendium
        //v0.6 Need to check whether this is a direct Actor reference or from a Compendium
        let actor = null;
        if (eActor.dataPackName) {
            // if an actor with this name has already been imported, use it
            actor = game.actors.getName(eActor.name);
            // couldn't find actor, get compendium and import
            if (!actor) {
                const actorPack = game.packs.get(eActor.dataPackName);
                if (!actorPack) {return null;}
                //Import this actor because otherwise you won't be able to see character sheet etc.
                //1.1.0e: In Foundry v10 may need to strip off prepended Compendium name
                const strippedActorId = (eActor.actorID).split(".").pop();
                actor = await game.actors.importFromCompendium(actorPack,strippedActorId, {}, {renderSheet: false});
            }
        } else {
            actor = game.actors.get(eActor.actorID);
        }
        return actor;
    }


    async generateTemplateExtractedActorTokenData() {
        //0.6.1d: Create a template array so we can tell how many saved vs. generated tokens we will have at display time
        //(without actually extracting Actor/Compendium data every time)
        if (!this.extractedActors?.length) {return;}
        for (let [iExtractedActor, eActor] of this.extractedActors.entries()) {
            this.extractedActors[iExtractedActor].generatedTokensData = [];  //clear this every time
            //v0.6.4: For random rolls, need the max number returned here
            //1.2.3c: Change to await call because of effects of Roll() now having to be called async
            const numActors = await QuickEncounter.getNumActors(eActor, {rollType: "template"});
//FIXME: Probably a more efficient way to fill an array 0..numActors-1            
            for (let iToken=0; iToken < numActors; iToken++ ) {
                //0.6.8: Put the generatedTokensData on the extractedActor, just like the savedTokensData
                this.extractedActors[iExtractedActor].generatedTokensData.push({actorId: eActor.actorID, isSavedToken : false});
            }
        }
    }

    async generateFullExtractedActorTokenData() {
        //v0.6.13: sourceNote is either the Scene Note we double-clicked, or the first one we find (if started from the Journal Entry)
        const coords = {x: this.sourceNoteData?.x, y: this.sourceNoteData?.y}

        if (!this.extractedActors?.length || !coords) {return;}
        const gridSize = canvas.dimensions.size;     

        for (let [iExtractedActor, eActor] of this.extractedActors.entries()) {
            this.extractedActors[iExtractedActor].generatedTokensData = [];  //clear this every time
            const actor = await QuickEncounter.getActor(eActor);
            if (!actor) {continue;}     //possibly will happen with Compendium
//FIXME: May have to update extractedActor with the imported actorId and then hopefully it won't re-import - see Issue #66
            //1.2.3c: Change to await call because of effects of Roll() now having to be called async
            const numActors = await QuickEncounter.getNumActors(eActor, {rollType : "full"});

             for (let iToken=0; iToken < numActors; iToken++) {
                 //Slightly vary the (x,y) coords so we don't pile all the tokens on top of each other and make them hard to find
                 //1.1.5e: Round the coordinates to integers (because otherwise we get a Model validation error)
                let tokenData = {
                    name : eActor.name,
                    x: coords.x + Math.round((Math.random() * 2*gridSize) - gridSize), //adjust position within +/- full grid increment,
                    y: coords.y + Math.round((Math.random() * 2*gridSize) - gridSize), //adjust position within +/- full grid increment,
                    hidden: true
                }
                //Use the prototype token from the Actors
                let tempToken;
                if (QuickEncounter.isFoundryV8Plus) {//Foundry 0.8.x
                    //0.8.0d: Use new TokenDocument constructor; does it handle token wildcarding? [probably didn't]
                    //0.8.2a: Per foundry.js#40276 use Actor.getTokenData (does handle token wildcarding)
                    //1.0.4b: Per https://github.com/foundryvtt/foundryvtt/issues/7766, getTokenData now returns a TokenDocument directly
                    let tempTokenData;
                    if (QuickEncounter.isFoundryV10Plus) {
                        //1.0.3b: .data is now merged into the object itself, so we have to strip off the prototype information 
                        //1.0.4b: And tempTokenData is actually a TokenDocument itself
                        tempTokenData = await actor.getTokenDocument(tokenData);
                        /* removed for 1.1.3
                        tokenData = tempTokenData;
                        Object.setPrototypeOf(tokenData, {});
                        */
                       //v1.1.3 Issue #125 re alpha of generated tokens (previously was getting an actual TokenDocument with the wrong base alpha)
                        tokenData = tempTokenData.toObject();
                    } else { //Foundry v8 and v9
                        tempTokenData = await actor.getTokenData(tokenData);
                        tempToken = new TokenDocument(tempTokenData, {actor: actor});
                        //v0.8.3b: Use Object.entries copying to get only the ownProperties (otherwise duplicate() chokes in createTokens())
                        //0.8.3c: Switch to using toObject()
                        tokenData = tempToken.data.toObject();
                    }
                } else {//Foundry 0.7.x
                    //v0.6.7: Call Token.fromActor() which does the merge but also handles wildcard token images
                    tempToken = await foundry.canvas.placeables.Token.fromActor(actor, tokenData);
                    //v0.8.4 toObject() not available in Foundry 0.7.x
                    tokenData = tempToken.data;
                }                 

                //If from a Compendium, we remember that and the original Compendium actorID
                if (eActor.dataPackName) {tokenData.compendiumActorId = eActor.actorID;}
                //0.6.8: Put the generatedTokensData on the extractedActor, just like the savedTokensData
                tokenData.isSavedToken = false; //0.8.2a: Moved here
                this.extractedActors[iExtractedActor].generatedTokensData.push(tokenData);
             }
        }
    }

    async createTokens(options) {
        if (!this.extractedActors?.length) {return;}

        //Have to also control tokens in order to add them to the combat tracker
        /* The normal token workflow (see TokenLayer._onDropActorData) includes:
        1. Get actor data from Compendium if that's what you used (this is probably worth doing)
        2. Positioning the token relative to the drop point (whereas we do it relative to a Map Note or previous position)
        3. Randomizing the token image if that is provided in the Prototype Token
        */

        let allCombinedTokensData = [];
        const showAddToCombatTrackerCheckbox = game.settings.get(QE.MODULE_NAME, "showAddToCombatTrackerCheckbox");
        for (const ea of this.extractedActors) {
            //0.9.3: FIX: Better way would be to keep the ExtractedActor structure all the way through to token creation and add to CT
            //but that would require a lot of changes
            //If showAddToCombatTrackerCheckbox === FALSE, then default addToCombatTracker to TRUE
            const addTokenToCombatTracker = showAddToCombatTrackerCheckbox ? ea.addToCombatTracker : true;
            for (const ctd of ea.combinedTokensData) {
                ctd.addToCombatTracker = addTokenToCombatTracker;
            }
            allCombinedTokensData = allCombinedTokensData.concat(ea.combinedTokensData);
        }

        //v0.5.0 Clone the token data so if the token is "frozen" change from TokenMold (for example) can be recovered
        //Also, use the ability of Token.create to handle an array
        //Annoyingly, Token.create returns a single token if you passed in a single element array
        //v0.8.2c: Pass options to force hidden/visible
        //0.6.1: If you use Alt-Run then create all tokens hidden regardless of how they were saved; Ctrl-Run make them visible
        //(generated tokens are hidden by default; saved tokens retain their original visibility unless overridden)
        let isHidden = null;
        if (options?.ctrl) {isHidden = false;}  
        if (options?.alt) {isHidden = true;}
        if (isHidden !== null) {
            for (const ctd of allCombinedTokensData ) {ctd.hidden = isHidden;}
        }
        //0.8.3c: Use duplicate here because allCombinedTokensData is a simple Object
        //0.9.0e: If the exact token is already on the scene (because we used the Leave option) then don't regenerate it
        //but in that case add the existing token to the existingTokens list
        let toCreateCombinedTokensData = [];
        let existingTokens = [];
        for (const ctd of allCombinedTokensData) {
            //if the exact-match token (by token._id) already exists on the Scene then don't recreate it
            const matchingToken = game.scenes.viewed.tokens.get(ctd._id);
            if (matchingToken) {
                //0.9.3d Remember if we should/shouldn't add to Combat Tracker
                matchingToken.addToCombatTracker = ctd.addToCombatTracker;
                existingTokens.push(matchingToken);
            } else {
                toCreateCombinedTokensData.push(deepClone(ctd));
            }
        }

        //We do need to check that toCreateCombinedTokensData is not empty (if everything is already on the Scene)
        const origCombinedTokensData = deepClone(toCreateCombinedTokensData);
        let tempCreatedTokens;

        //0.9.3f: Fix 0.8.0 deprecation warning: call canvas.scene.createEmbeddedDocuments() instead of Token.create()
        if (QuickEncounter.isFoundryV8Plus) {
            tempCreatedTokens = toCreateCombinedTokensData.length ? await canvas.scene.createEmbeddedDocuments("Token",toCreateCombinedTokensData) : [];
        } else {
            tempCreatedTokens = toCreateCombinedTokensData.length ? await foundry.canvas.placeables.Token.create(toCreateCombinedTokensData,{hidden: isHidden}) : [];
        }

        //And Token.create unfortunately returns an element, not an array if you pass a length=1 array
        let encounterTokens;
        if (tempCreatedTokens.length === 0) {
            encounterTokens = []; //No tokens were created (perhaps because they all exist on the scene)
        } else {
            encounterTokens = Array.isArray(tempCreatedTokens) ? tempCreatedTokens : [tempCreatedTokens];
        }



        //0.9.0 Move if (freezeCapturedTokens) outside the loop
        //0.9.3 Move it back in because we're using the loop to remember addToCombatTracker also
        //v0.6.1d: If it's a savedToken (one that was "captured" then check if it should be frozen as is or regenerated for example by Token Mold)
        //Actor-generated tokens are always generated
        //v0.5.3d: Check the value of setting "freezeCapturedTokens"
        const freezeCapturedTokens = game.settings.get(QE.MODULE_NAME, "freezeCapturedTokens");
        for (let i=0; i<toCreateCombinedTokensData.length; i++) {
            //v0.5.0: Now reset the token data in case it was adjusted (e.g. by Token Mold), just for those that are frozen
            //v0.6.1d: If freezeCapturedTokens = true, then reset the savedTokens
            if (freezeCapturedTokens && toCreateCombinedTokensData[i].isSavedToken) {
                //Ignore errors that happen during this update
                try {
                    //0.9.1b: Update back to the original data (in case it was changed by TokenMold or other)
                    //1.0.5b: If there are no updates then update() returns the (empty) list of changes leaving createdTokens[i] undefined
                    await encounterTokens[i].update(origCombinedTokensData[i]);
                } catch {}
            }
            //0.9.3d Remember if we should/shouldn't add to Combat Tracker
            //FIX: This doesn't handle if any of the token creations fail - to do that we would have to handle token creation individually
            encounterTokens[i].addToCombatTracker = origCombinedTokensData[i].addToCombatTracker;
        }

        //0.9.3d Fixed: We can't add the existing tokens until we've taken care of the reset against origCombinedTokensData[] (=toCreateCombinedTokensData[])
        //0.9.0e: Add back the QE tokens already on the scene
        encounterTokens = encounterTokens.concat(existingTokens);

        //1.2.0d: See if we are meant to add Player tokens; doing in createTokens() here because of the (future) possibility we might create player tokens
        const addPlayerTokensToCT = game.settings.get(QE.MODULE_NAME, "addPlayerTokensToCT");
        if (["inScene", "loggedIn"].includes(addPlayerTokensToCT)) {
            //Get scene tokens (documents) that are associated with players
            let playerTokens = canvas.tokens.placeables.filter(t => t.actor?.hasPlayerOwner === true).map(t => {
                const tokenDocument = t.document;
                tokenDocument.addToCombatTracker = true;    //have to set this because non-player tokens can be selectively added
                return tokenDocument;
            });
            if ("loggedIn" === addPlayerTokensToCT) {
                //To filter the playerTokens for only those logged-in:
                //Get the list of "active users": game.users.filter(u => u.active === true); also filter out the GM-user
                //1.2.1c: Thanks to "DrMcCoy"; Look at playerTokens.filter(pt => pt.actor) and see which actors match the user.character (primary assigned character)
                const activeUsers = game.users.filter(u => (u.active === true) && (u.role <= CONST.USER_ROLES.TRUSTED));
                playerTokens = playerTokens.filter(pt => {
                    for (const user of activeUsers) {
                        if (user.character === pt.actor) {return true;}
                    }
                    return false;
                });
            }
            encounterTokens = encounterTokens.concat(playerTokens);
        }

        return encounterTokens;
    }//end async createTokens()

    async createTiles(savedTilesData, shift={x:0, y:0}, options=null) {
        if (!savedTilesData?.length) {return;}
        //0.7.1: Translate tiles if appropriate (copy/pasted the Map Note)
        let shiftedTilesData = savedTilesData.map(std => {
            std.x += shift.x;
            std.y += shift.y;
            return std;
        });

        //0.6.1/0.7.1: If you use Alt-Run then create all tiles hidden regardless of how they were saved; Ctrl-Run make them visible
        //saved tiles retain their original visibility unless overridden
        for (let i=0; i<shiftedTilesData.length; i++) {
            if (options?.ctrl) {shiftedTilesData[i].hidden = false;}  
            if (options?.alt) {shiftedTilesData[i].hidden = true;}
        }
        //0.9.9a: Tile.create() has been deprecated - must have reverted to this code from somewhere else
        let createdTiles;
        if (QuickEncounter.isFoundryV8Plus) {
            createdTiles = shiftedTilesData.length ? await canvas.scene.createEmbeddedDocuments("Tile", shiftedTilesData) : [];
        } else {
            createdTiles = await Tile.create(deepClone(shiftedTilesData));
        }

        return createdTiles;
    }

    static async createCombat(encounterTokens) {
        if (!encounterTokens || !encounterTokens.length) {return;}
        //Stage A (friendly groupings): If no token is flagged for the Combat Tracker, this is a
        //pure grouping drop (e.g. a friendly party or allied NPCs) - skip combat entirely so we
        //don't start a Combat, roll initiative, or flicker token control. Disposition is untouched.
        if (!encounterTokens.some(t => t.addToCombatTracker)) {return;}
        const tabApp = ui.combat;

        if (QuickEncounter.isFoundryV12Plus) {
            //In v12, don't control tokens and toggle combat state - just use createCombatant()
            //Modeled after Foundry v12 deprecated toggleCombat
            TokenDocument.implementation.createCombatants(encounterTokens.filter(t => t.addToCombatTracker));

        } else {//Foundry v11 and before
            //0.9.3d Find the first token to be added to the Combat Tracker and work around that
            let firstAddedToCT = null; 

            let tokenObject;
            for (const token of encounterTokens) {
                if (QuickEncounter.isFoundryV8Plus) {//0.8.0e: 
                    tokenObject = token.object;
                } else {//Foundry 0.7.x
                    tokenObject = token;
                }      
                //0.9.3d: Only add to Combat Tracker if addToCombatTracker set (the default)      
                //Control the tokens (because that is checked in adding them to the Combat Tracker)
                if (token.addToCombatTracker) {
                    if (!firstAddedToCT) {
                        //But release any others first (so that we don't inadvertently add them to combat) using the "first" one arbitrarily
                        firstAddedToCT = tokenObject;
                        firstAddedToCT.control({releaseOthers : true, updateSight : false, pan : true});
                    }
                    tokenObject.control({releaseOthers : false, updateSight : false});
                }
            }

            //Load the recovered tokens into the combat Tracker
            //Only have to toggle one of them to add all the controlled tokens
            if (firstAddedToCT) await firstAddedToCT.toggleCombat();

             //Now release control of them as a group, because otherwise the stack is hard to see             
            for (const token of encounterTokens) {
                if (QuickEncounter.isFoundryV8Plus) {//0.8.0e: 
                    tokenObject = token.object;
                } else {//Foundry 0.7.x
                    tokenObject = token;
                } 
                tokenObject.release();
            }
        }

        //Pop-open the floating combat tracker
        //0.6: Moved after toggling combat in case that actually creates the combat entity
        tabApp.renderPopout(tabApp);

    }

    static async onDeleteCombat(combat, options, userId) {
        if (!combat || !game.user.isGM) {return;}    

        //v0.9.0c: This has always been hostile NPCs
        //Get list of hostile NPCs
        let hostileNPCCombatants;
        let defeatedHostileNPCCombatants; 
        //1.1.1 Check for Foundry 10
        if (QuickEncounter.isFoundryV10Plus) {
            hostileNPCCombatants = combat.turns?.filter(t => ((t.token?.disposition === CONST.TOKEN_DISPOSITIONS.HOSTILE) && (!t.actor || !t.players?.length)));
            defeatedHostileNPCCombatants = combat.turns?.filter(t => (t.defeated &&
                                                            (t.token?.disposition === CONST.TOKEN_DISPOSITIONS.HOSTILE) && (!t.actor || !t.players?.length)));
        } else if (QuickEncounter.isFoundryV8Plus) {//Foundry 0.8.x
            hostileNPCCombatants = combat.turns?.filter(t => ((t.token?.data?.disposition === CONST.TOKEN_DISPOSITIONS.HOSTILE) && (!t.actor || !t.players?.length)));
            defeatedHostileNPCCombatants = combat.turns?.filter(t => (t.data.defeated &&
                                                            (t.token?.data?.disposition === CONST.TOKEN_DISPOSITIONS.HOSTILE) && (!t.actor || !t.players?.length)));
        } else {//Foundry 0.7.x
            hostileNPCCombatants = combat.turns?.filter(t => ((t.token?.disposition === CONST.TOKEN_DISPOSITIONS.HOSTILE) && (!t.actor || !t.players?.length)));
        }

        //And of player-owned tokens
        const pcTokens = combat.turns?.filter(t => (t.actor && t.players?.length));

        //If the "Display XP" option is set, work out how many defeated foes and how many Player tokens
        //v0.9.0: Moved to displayXP
        //Only works with 5e - the setting is only displayed if that's true
        const shouldDisplayXPAfterCombat = game.settings.get(QE.MODULE_NAME, "displayXPAfterCombat");
        if (shouldDisplayXPAfterCombat) {await QuickEncounter.displayXP(hostileNPCCombatants, pcTokens);}

        //If the "Delete Tokens after Combat" option is set, ask with a two option dialog
        const showDeleteTokensDialogAfterCombat = game.settings.get(QE.MODULE_NAME, "showDeleteTokensDialogAfterCombat");
        if (showDeleteTokensDialogAfterCombat) {await QuickEncounter.deleteTokensAfterCombatDialog(hostileNPCCombatants, defeatedHostileNPCCombatants);}

    }

    static async displayXP(hostileNPCCombatants, pcTokens) {
        //Now compute total XP and XP per player
        if (!hostileNPCCombatants || !hostileNPCCombatants.length || !pcTokens) {return;}
        const totalXP = QuickEncounter.computeTotalXPFromTokens(hostileNPCCombatants);
        if (!totalXP) {return;}
        const xpPerPlayer = pcTokens.length ? Math.round(totalXP/pcTokens.length) : null;
        let content = game.i18n.localize("QE.XPtoAward.TOTAL") + totalXP;
        if (xpPerPlayer) {content += (game.i18n.localize("QE.XPtoAward.PERPLAYER") + xpPerPlayer);}

        EncounterNote.dialogPrompt({
            title: game.i18n.localize("QE.XPtoAward.TITLE"),
            content: content,
            label: "",
            callback: () => { console.log(`XP to award ${content}`); },
            options: {
                top: window.innerHeight - 350,
                left: window.innerWidth - 720,
                width: 400,
                jQuery: false
            }
        });
    }

    static async deleteTokensAfterCombatDialog(hostileNPCCombatants, defeatedHostileNPCCombatants) {
        Dialog3.buttons3({
            title: game.i18n.localize("QE.DeleteTokensAfterCombat.TITLE"),
            content: game.i18n.localize("QE.DeleteTokensAfterCombat.CONTENT"),
            button1cb: () => {//All
                //in QE v0.9.x we're only supporting Foundry 0.8.+
                const tokensToDeleteIds = hostileNPCCombatants.map(ct => {return ct.token.id});
                canvas.scene.deleteEmbeddedDocuments("Token", tokensToDeleteIds);
            },
            button2cb: () => {//Defeated Only
                //in QE v0.9.x we're only supporting Foundry 0.8.+
                const tokensToDeleteIds = defeatedHostileNPCCombatants.map(ct => {return ct.token.id});
                canvas.scene.deleteEmbeddedDocuments("Token", tokensToDeleteIds);
            },
            button3cb: null,
            buttonLabels : ["QE.DeleteTokensAfterCombat.DELETEALL",  "QE.DeleteTokensAfterCombat.DELETEDEFEATED"]
        });
    }


    static getActorXP(actor) {
        if (!actor || (game.system.id !== "dnd5e" && game.system.id !== "ose")) {return null;}
        try {
            if (QuickEncounter.isFoundryV10Plus) {
                if (game.system.id === "ose") {
                    return actor.system?.details?.xp;
                }
                return actor.system?.details?.xp?.value;
            } else {
                return actor.data?.data?.details?.xp?.value;
            }
        } catch (err) {
            return null;
        }
    }

    static computeTotalXPFromTokens(tokens) {
        if (!tokens || (game.system.id !== "dnd5e" && game.system.id !== "ose")) { return; }
        let totalXP = null;
        for (const token of tokens) {
            const xp = Number(QuickEncounter.getActorXP(token?.actor));
            if (Number.isFinite(xp) && xp > 0) {
                totalXP = (totalXP ?? 0) + xp;
            }
        }
        return totalXP;
    }

    computeTotalXP() {
        //Compute total XP from non-character, fixed-number (non-die-roll) extracted actors
        //The final XP depends on who was non-friendly, computed from what tokens you pass to computeTotalXPFromTokens
        const extractedActors = this.extractedActors;
        let totalXP = null;
        if (extractedActors?.length) {
            for (const eActor of extractedActors) {
                const actor = game.actors?.get?.(eActor.actorID);
                const actorXP = Number(QuickEncounter.getActorXP(actor));
                const actorType = actor?.type ?? actor?.data?.type;
                //Only include non-character tokens (5e "npc" or OSE "monster") in XP
                if (Number.isFinite(actorXP) && actorXP > 0 && (actorType === "npc" || actorType === "monster")) {
                    if (!totalXP) {totalXP = 0;}
                    //Allow for numActors being a roll (e.g. [[/r 1d4]]) in which case we ignore the XP
                    //although we probably should provide a range or average
                    if (typeof eActor.numActors === "number") {
                        totalXP += eActor.numActors * actorXP;
                    }
                }
            }
        }
        return totalXP;
    }

    renderTotalXPLine() {
        const totalXP = this.computeTotalXP();
        if (!totalXP) {return null;}
        return `${game.i18n.localize("QE.TotalXP.CONTENT")} ${totalXP}XP<br>`;
    }

    /* Hook on JournalSheet Header buttons */
    static async getJournalSheetHeaderButtons(journalSheet, buttons) {
        //0.7.3: Add a Show QE button if this JE has a Quick Encounter and showQEAutomatically is false OR the QE has been hidden
        const quickEncounter = QuickEncounter.extractQuickEncounter(journalSheet);
        //1.1.0b: Issue #108 (https://github.com/spetzel2020/quick-encounters/issues/108) - hack solution to always show the Show button in Foundry 10
        const displayShowQEButton = QuickEncounter.isFoundryV10Plus || !game.settings.get(QE.MODULE_NAME,"showQEAutomatically") || quickEncounter?.hideQE;
        //If this is an inferred QE (from the presence of Actors), quickEncounter=null because the the journalSheet HTML hasn't been built yet
        if (displayShowQEButton) {
            buttons.unshift({
                label: "QE.JEBorder.ShowQE",
                class: "showQE",
                //1.1.3c Issue 105: Replace raised-fist with crossed-swords to be consistent with CT
                icon: QuickEncounter.isFoundryV14Plus ? "fa-solid fa-hand-fist" : "fas fa-swords",
                onclick: async ev => {
                    // 1.1.0b: If Foundry v10 then show all QEs 
                    if (QuickEncounter.isFoundryV10Plus) {
                        for (let journalEntryPageId of journalSheet.object?.pages?.keys()) {
                            const journalPageSheet = journalSheet.getPageSheet(journalEntryPageId);
                            //Also reset the hide toggle (because otherwise this will never show automatically)
                            const qe2 = QuickEncounter.extractQuickEncounter(journalPageSheet);
                            if (qe2 && journalPageSheet?.qeDialog) {
                                qe2.hideQE = null;
                                qe2.serializeIntoJournalEntry();
                                journalPageSheet.qeDialog.render(true);
                            }
                        }
                    } else {
                        //re-extract the Quick Encounter because the HTML is now available
                        const qe2 = QuickEncounter.extractQuickEncounter(journalSheet);
                        //Toggle the default to always show from now on (otherwise you have no way of turning it on again)
                        if (qe2) {
                            qe2.hideQE = false;
                            qe2.serializeIntoJournalEntry();
                            journalSheet.qeDialog?.render(true);
                        }
                    }
                }
            });
        }
    }

    /* Hook on renderJournalSheet */
    static async onRenderJournalSheet(journalSheet, html) {
        //1.0.4e: In Foundry v10 we hook on JournalPageSheet (and inherit the Journal setting if present)
        if (!game.user.isGM || QuickEncounter.isFoundryV10Plus) {return;}

        const $html = $(html);
        //v0.5.0 If this could be a Quick Encounter, add the button at the top and the total XP
        //v0.5.3 Remove any existing versions of this first before recomputing it - limit to 5 checks just in case
        for (let iCheck=0; iCheck < 5; iCheck++) {
            const qeDiv = $html.find("#QuickEncounterIntro");
            if (!qeDiv || !qeDiv[0] || !qeDiv[0].parentNode) {break;}
            qeDiv[0].parentNode.removeChild(qeDiv[0]);
        }

        const quickEncounter = QuickEncounter.extractQuickEncounter(journalSheet);

        //Build and show the QE Dialog and add to the displayed Journal Entry
        if (quickEncounter) {
            await quickEncounter.displayQEDialog(journalSheet, $html);
        }
    }

    // Hook on renderJournalPageSheet for Foundry v10 multi-page Journals
    static async onRenderJournalPageSheet(journalPageSheet, html) {
        //Should never get into onRenderJournalPageSheet unless v10 but test anyway
        //1.0.5g: Suppress this hook if this an editor window (because that duplicates the QE, and incorrectly)
        if (!game.user.isGM || journalPageSheet?.isEditable || !QuickEncounter.isFoundryV10Plus) {return;}
        //v14: ApplicationV2 journals use onRenderJournalEntryPageSheetV14 instead; don't also inject here.
        if (QuickEncounter.isFoundryV14Plus) {return;}
        const $html = $(html);
        /* 1.0.4e: To handle new (Foundry v10) and pre-multi-page Journals we check:
            1. Is there an embedded Quick Encounter in the Journal Page Sheet
            2. Is there an embedded Quick Encounter in the parent Journal Sheet
            3. Is there a Quick Encounter which can be generated from the embedded Actors in the Page
            4. (Not in this hook, but for Foundry <=v9) Extract QE from embedded Actors in the Journal Sheet
        */
        //Option 1: Is there embedded Quick Encounter in the Journal Page Sheet?
        //FIX: Would prefer to use DOM Selector here, but we're already using JQuery
        const journalEntryPage = journalPageSheet?.object;
        let quickEncounter = QuickEncounter.deserializeFromJournalEntry(journalEntryPage);

        if (!quickEncounter) {
            //Option 2: Is there an embedded Quick Encounter in the parent Journal Sheet?
            //(This won't return one with isMigratedToV10 set)
            const journalEntry = journalPageSheet?.object?.parent;
            quickEncounter = QuickEncounter.deserializeFromJournalEntry(journalEntry);

            if (quickEncounter) {
                //v1.0.5c: On-demand migration: If this is JournalPage0 (the default one created from pre-v10), then associate this QE with it
                const journalEntryPage0 = journalEntry.pages?.values()?.next()?.value;
                if (journalEntryPage === journalEntryPage0) {
                    quickEncounter.serializeIntoJournalEntry(journalEntryPage0);
                    //1.0.5f: Set isMigratedToV10 on the original JE-level QE so that it won't be read again in Foundry v10
                    quickEncounter.isMigratedToV10 = true;
                    quickEncounter.serializeIntoJournalEntry(journalEntry);
                    delete quickEncounter.isMigratedToV10;  //Don't want to filter out QEs from JournalEntryPages
                } else {
                    //If this isn't page0, then ignore the QE associated with the JE (this allows us to pick QEs generated from embedded actors)
                    quickEncounter = null;
                }
            }
        }

        if (!quickEncounter) {
            //Option 3: Extract a Quick Encounter from embedded Actors
            const header = $html[0];
            const parentElement = $(header.parentElement);
            quickEncounter = QuickEncounter.extractQuickEncounterFromEmbedded(journalEntryPage, parentElement);
        }

        //Build and show the QE Dialog and add to the displayed Journal Entry
        if (quickEncounter) {
            await quickEncounter.displayQEDialog(journalPageSheet, $html);
        }
    }

    //v14: The journal is ApplicationV2, so the legacy renderJournalPageSheet hook/jQuery DOM no longer
    //fires. Each page sheet renders via JournalEntrySheet#_renderPageView, so we hook the base render
    //hook (renderJournalEntryPageSheet fires for every page-sheet subtype) and inject the "Run Quick
    //Encounter" button into the page's native HTMLElement. This restores the in-journal run button
    //without migrating the QESheet companion dialog (clicking runs the encounter directly).
    static async onRenderJournalEntryPageSheetV14(app, element, context, options) {
        if (!QuickEncounter.isFoundryV14Plus || !game.user?.isGM || !element) {return;}
        // Suppress on standalone page edit windows so editing prose/markdown doesn't duplicate QESheet
        if (app?.options?.mode === "edit" && !app?.isView) {return;}

        //In v14 app.document is the JournalEntryPage:
        // 1) Method 1: explicit QE flag stored on the page
        // 2) Legacy single-page migration: QE flag stored on parent JournalEntry (only for page 0)
        // 3) Method 2: embedded @UUID[Actor.<id>] / Compendium Actor / RollTable links in page HTML
        const page = app.document;
        let quickEncounter = QuickEncounter.deserializeFromJournalEntry(page);
        if (!quickEncounter && page?.parent) {
            const parentQE = QuickEncounter.deserializeFromJournalEntry(page.parent);
            if (parentQE) {
                const page0 = page.parent.pages?.values?.()?.next?.()?.value;
                if (page === page0) {
                    parentQE.serializeIntoJournalEntry(page0);
                    parentQE.isMigratedToV10 = true;
                    parentQE.serializeIntoJournalEntry(page.parent);
                    delete parentQE.isMigratedToV10;
                    quickEncounter = parentQE;
                }
            }
        }
        if (!quickEncounter) {
            quickEncounter = QuickEncounter.extractQuickEncounterFromEmbedded(page, element);
        }
        if (!quickEncounter) {return;}  //not a Quick Encounter page - leave the sheet untouched

        if (page && !page.clickedNote && (QuickEncounter.hoveredNote?.entry?.id === page.parent?.id || QuickEncounter.hoveredNote?.page?.id === page.id)) {
            page.clickedNote = QuickEncounter.hoveredNote;
        }
        if (quickEncounter.checkAndFixOriginalNoteData(page?.clickedNote)) {
            quickEncounter.serializeIntoJournalEntry();
        }

        //Avoid duplicating the button if the page re-renders
        element.querySelector("#QuickEncounterIntro")?.remove();

        const totalXPLine = quickEncounter.renderTotalXPLine();
        let noMapNoteWarning = null;
        const qeScene = EncounterNote.getEncounterScene(quickEncounter.journalEntry);
        if (!qeScene) {
            noMapNoteWarning = `${game.i18n.localize("QE.AddToCombatTracker.NoMapNote")}`;
        }

        const qeJournalEntryIntro = await foundry.applications.handlebars.renderTemplate(
            "modules/quick-encounters/templates/qeJournalEntryIntro.html",
            {totalXPLine, noMapNoteWarning}
        );

        //element is a native HTMLElement; inject at the top of the page content (robust fallback chain)
        const target = element.querySelector(".editor-content")
            ?? element.querySelector(".journal-page-content")
            ?? element;
        target.insertAdjacentHTML("afterbegin", qeJournalEntryIntro);

        const button = element.querySelector('#QuickEncounterIntro button[name="addToCombatTracker"]');
        if (button) {
            button.addEventListener("click", (event) => {
                event.preventDefault();
                //No clickedNote here; run() resolves the Map Note via findMapNoteForJE / noMapNoteDialog
                quickEncounter.run(event);
            });
        }

        //v14: Also open the QESheet companion popup (combatant list / counts / Run-Add-Save). Cache it on
        //the page sheet so re-renders reuse the same window; the in-journal button above still runs directly.
        let qeDialog = app.qeDialog;
        if (qeDialog) {
            qeDialog.update(quickEncounter);
        } else {
            qeDialog = new QESheet(quickEncounter, {
                qeJournalEntry: page,                                   //flag/remove() live on the page
                title: app.title ?? page?.name,
                isFromCompendium: page?.pack ?? page?.parent?.pack ?? null
            });
            app.qeDialog = qeDialog;
        }
        if (game.settings.get(QE.MODULE_NAME, "showQEAutomatically") || quickEncounter?.showQEOnce || page?.showQEOnce) {
            delete quickEncounter.showQEOnce;
            if (page) { delete page.showQEOnce; }
            qeDialog.render({force: true});
        }
    }


    async displayQEDialog(journalSheet, html) {
        const qeJournalEntry = journalSheet.object;
        const $html = $(html);
        //0.6.13: If we opened this from a Scene Note, then remember that (because you could move off to another Note)
        //But once the Journal Entry is open we don't reset it, even if subsequently we re-render (e.g. adding another Actor)
        //Allows for .entry to be null (if you deleted the Note by itself)
        if (!qeJournalEntry.clickedNote && (QuickEncounter.hoveredNote?.entry?.id === journalSheet.object.id)) {
            qeJournalEntry.clickedNote = QuickEncounter.hoveredNote;
        }
        //0.6.13: If originalNoteData is not set (pre-0.6.13) then we may be able to recover it from a saved Token
        if (this.checkAndFixOriginalNoteData(qeJournalEntry.clickedNote)) {
            this.serializeIntoJournalEntry();
        }
        const totalXPLine = this.renderTotalXPLine();

        //If there's no Map Note, include a warning
        let noMapNoteWarning = null;
        const qeScene = EncounterNote.getEncounterScene(qeJournalEntry);
        if (!qeScene) {
            noMapNoteWarning = `${game.i18n.localize("QE.AddToCombatTracker.NoMapNote")}`;
        }
        
        //v0.6.1: Also pop open a companion dialog with details about what tokens have been placed and XP
        //0.7.0 Remove option to not use the QE Dialog
        //v0.6.10: First attempt to reuse the existing QE dialog (not using app.id)
        let qeDialog = journalSheet.qeDialog;
        if (qeDialog) {
            qeDialog.update(this);    //have to update since we extract a new one each time
        } else {
            //0.8.0: If this is being viewed out of a Compendium, present a different read-only Quick Encounter Dialog with instructions
            //0.8.0d: Relax the null test for qeJournalEntry.compendium
            //1.0.4j: Pass qeJournalEntry so we don't need the journalEntryId to do a QuickEncounter.remove()
            qeDialog = new QESheet(this, {qeJournalEntry : qeJournalEntry, title : journalSheet.title, isFromCompendium : qeJournalEntry.compendium});
            journalSheet.qeDialog = qeDialog;
        }

        //0.7.3 OPen the QE automatically (default) in general unless you have hidden it
        let showQEDialog;
        if (QuickEncounter.isFoundryV10Plus) {
            //1.1.0b: No per QE Hide ability in Foundry V10
            showQEDialog = game.settings.get(QE.MODULE_NAME, "showQEAutomatically");
        } else {
            showQEDialog =  ((this.hideQE === null) && game.settings.get(QE.MODULE_NAME, "showQEAutomatically")) || !(this.hideQE ?? true);
        }
        if (showQEDialog || qeJournalEntry?.showQEOnce) {
            delete qeJournalEntry.showQEOnce;
            qeDialog.render(true);
        }

        const qeJournalEntryIntro = await renderTemplate('modules/quick-encounters/templates/qeJournalEntryIntro.html', {totalXPLine, noMapNoteWarning});

        $html.find('.editor-content').prepend(qeJournalEntryIntro);
        //If there's an embedded button, then add a listener
        $html.find('button[name="addToCombatTracker"]').click(event => {
            this.run(event);
        });
    }


}

// v13+ removed the bare global `Dialog`; the legacy v1 class now lives at
// foundry.appv1.api.Dialog. Resolve whichever exists at load time so the
// `extends` below doesn't throw "Class extends value undefined" during import
// (which would abort this whole module and stop all of its hooks registering).
export const BaseDialog = (typeof Dialog !== "undefined" && Dialog) || globalThis.foundry?.appv1?.api?.Dialog || class {};

export class Dialog3 extends BaseDialog {
    //1.0.2: Pass the event through to the button callback
    static async buttons3({title, content, button1cb, button2cb, button3cb, buttonLabels, options={}}) {
        const DialogClass = globalThis.DialogV2 || globalThis.foundry?.applications?.api?.DialogV2;
        if (DialogClass) {
            const buttons = [
                {
                    action: "button1",
                    label: game.i18n.localize(buttonLabels[0]),
                    callback: (event, button) => {
                        return button1cb ? button1cb(null, event) : true;
                    }
                },
                {
                    action: "button2",
                    label: game.i18n.localize(buttonLabels[1]),
                    callback: (event, button) => {
                        return button2cb ? button2cb(null, event) : false;
                    }
                }
            ];
            if (button3cb) {
                buttons.push({
                    action: "button3",
                    label: game.i18n.localize(buttonLabels[2]),
                    callback: (event, button) => {
                        return button3cb ? button3cb(null, event) : false;
                    }
                });
            }
            const classes = Array.isArray(options.classes) 
                ? Array.from(new Set(["ose", "dialog", ...options.classes]))
                : ["ose", "dialog"];
            const position = mergeObject({
                width: options.width || 400,
                height: options.height || "auto"
            }, options.position || {});

            const dialog = new DialogClass({
                window: {
                    title: title
                },
                content: content,
                buttons: buttons,
                classes: classes,
                position: position
            });
            dialog.render({ force: true });
            return dialog;
        }
        //Also can function as a generic 2-button dialog by passing button3b=null
        return new Promise((resolve, reject) => {
            const dialog = new this({
                title: title,
                content: content,
                buttons: {
                    button1: {
                        icon: null,
                        label: game.i18n.localize(buttonLabels[0]),
                        callback: (html,event=null) => {
                            const result = button1cb ? button1cb(html, event) : true;
                            resolve(result);
                        }
                    },
                    button2: {
                        icon: null,
                        label: game.i18n.localize(buttonLabels[1]),
                        callback:  (html,event=null) => {
                            const result = button2cb ? button2cb(html,event) : false;
                            resolve(result);
                        }
                    },
                    button3: {
                        icon: null,
                        label: game.i18n.localize(buttonLabels[2]),
                        callback:  (html,event=null) => {
                            const result = button3cb ? button3cb(html,event) : false;
                            resolve(result);
                        }
                    }
                },
                default: "button1",
                close: () => reject
            }, options);

            if (!button3cb) {
                delete dialog.data.buttons.button3;
            }
            dialog.render(true);
        });
    }

    //1.0.2: Override the click and submit so we can pass the event (and eventually determine if Ctrl- or Alt- were used)
    //override
    _onClickButton(event) {
        const id = event.currentTarget.dataset.button;
        const button = this.data.buttons[id];
        this.submit(button, event);
    }
    //override
    submit(button, event=null) {
        try {
            if (button.callback) button.callback(this.options.jQuery ? this.element : this.element[0], event);
            this.close();
        } catch (err) {
            ui.notifications.error(err);
            throw new Error(err);
        }
    }
}


/** HOOKS */
if (typeof Hooks !== "undefined") {
//0.6.13: Can't hook on actually clicking on the Note, so on hoverIn/hoverOut we record which Note we're on
//and then set qeJournalEntry.clickedNote in the renderJournalEntry Hook
Hooks.on("hoverNote", (note, startedHover) => {
    if (!note || !game.user.isGM) {return;}
    if (startedHover) {
        QuickEncounter.hoveredNote = note;
    } else {
        QuickEncounter.hoveredNote = null;
    }
});

//pre-Foundry v10 (no multi-page Journal)
//Add a listener for the embedded Encounter button and record the scene if we can
Hooks.on(`renderJournalSheet`,  QuickEncounter.onRenderJournalSheet);

//The Journal Sheet  looks to see if this is the Tutorial and deletes the Journal Entry if so
//Placing a map Note is moved to when you actually run the Encounter
Hooks.on('closeJournalSheet', async (journalSheet, html) => {
    if (!game.user.isGM) {return;}
    const journalEntry = journalSheet.object; 

    //0.5.3: BUG: If you had the Tutorial JE open it would delete another Journal Entry when you closed it
    //This was happening because $("QuickEncountersTutorial") by itself was searching the whole DOM
    if (journalSheet.element.find("#QuickEncountersTutorial").length) {
        //This is the tutorial Journal Entry
        //v0.4.0 Check that we haven't already deleted this (because onDelete -> close)
        if (game.journal.get(journalEntry.id)) {
            //v0.8.3: Switch to use JournalEntry.deleteDocuments(ids)
            if (QuickEncounter.isFoundryV8Plus) {
                if (QuickEncounter.isFoundryV12Plus) {
                    await getDocumentClass("JournalEntry").deleteDocuments([journalEntry.id])
                } else {
                    await JournalEntry.deleteDocuments([journalEntry.id]);
                }
            } else {//Foundry v0.7
                await JournalEntry.delete(journalEntry.id);
            }
        }
    }

    //v0.6.1: If there's a QE dialog open, close that too
    if (journalSheet.qeDialog) {
        journalSheet.qeDialog.close();
        delete journalSheet.qeDialog;
    }

    //v1.0.5e: Close open Journal Page Sheet QEs - for some reason the journalEntryPage.sheet is not updated so we have to use the getPageSheet() method
    //v1.0.7a: Check for isFoundryV10Plus
    if (QuickEncounter.isFoundryV10Plus) {
        for (let journalEntryPageId of journalEntry.pages?.keys()) {
            const journalPageSheet = journalSheet.getPageSheet(journalEntryPageId);
            if (journalPageSheet?.qeDialog) {
                journalPageSheet.qeDialog.close();
                delete journalPageSheet.qeDialog;
            }
        }
    }

    delete journalEntry.clickedNote;
});

//v14: ApplicationV2 JournalEntrySheet close & header controls
Hooks.on("closeJournalEntrySheet", async (app) => {
    if (!game.user?.isGM) {return;}
    const journalEntry = app.document;
    if (!journalEntry) {return;}

    const hasTutorialEl = Boolean(app.element?.querySelector?.("#QuickEncountersTutorial"));
    const isTutorialDoc = hasTutorialEl || (
        journalEntry.name === game.i18n.localize("QE.HowToUse.TITLE")
        && Array.from(journalEntry.pages?.values?.() ?? []).some(p => p?.text?.content?.includes?.("QuickEncountersTutorial"))
    );
    if (isTutorialDoc && game.journal?.get?.(journalEntry.id)) {
        const JournalEntryCls = (typeof getDocumentClass === "function" ? getDocumentClass("JournalEntry") : null) ?? JournalEntry;
        await JournalEntryCls.deleteDocuments([journalEntry.id]);
    }

    if (app.qeDialog) {
        app.qeDialog.close();
        delete app.qeDialog;
    }
    for (const pageId of journalEntry.pages?.keys?.() ?? []) {
        const pageSheet = app.getPageSheet?.(pageId);
        if (pageSheet?.qeDialog) {
            pageSheet.qeDialog.close();
            delete pageSheet.qeDialog;
        }
        const page = journalEntry.pages.get(pageId);
        if (page) { delete page.clickedNote; }
    }
    delete journalEntry.clickedNote;
});

Hooks.on("getHeaderControlsApplicationV2", (app, controls) => {
    if (!QuickEncounter.isFoundryV14Plus || !game.user?.isGM) {return;}
    const doc = app?.document;
    if (doc?.documentName !== "JournalEntry") {return;}
    if (controls.some(c => c.action === "showQE")) {return;}
    controls.push({
        icon: "fa-solid fa-hand-fist",
        label: "QE.JEBorder.ShowQE",
        action: "showQE",
        onClick: async () => {
            const activePageIds = Array.isArray(app._pages) && app._pages.length
                ? app._pages
                : (app.pageId ? [app.pageId] : Array.from(doc.pages?.keys?.() ?? []));
            for (const pageId of activePageIds) {
                const pageSheet = app.getPageSheet?.(pageId);
                if (pageSheet?.qeDialog) {
                    if (pageSheet.qeDialog.object) {
                        pageSheet.qeDialog.object.hideQE = null;
                    }
                    pageSheet.qeDialog.render({ force: true });
                } else {
                    const page = doc.pages?.get?.(pageId);
                    const pageEl = app.element?.querySelector?.(`[data-page-id="${pageId}"]`) ?? pageSheet?.element;
                    const qe = QuickEncounter.extractQuickEncounterFromJEOrEmbedded(page, pageEl);
                    if (qe && pageSheet) {
                        pageSheet.qeDialog = new QESheet(qe, {
                            qeJournalEntry: page,
                            title: pageSheet.title ?? page?.name,
                            isFromCompendium: page?.pack ?? doc?.pack ?? null
                        });
                        pageSheet.qeDialog.render({ force: true });
                    }
                }
            }
        }
    });
});


//1.0.4c: Foundry v10.277 - support for multipage Journal
Hooks.on(`renderJournalPageSheet`, QuickEncounter.onRenderJournalPageSheet )
//v14: ApplicationV2 page sheets fire renderJournalEntryPageSheet (for every page-sheet subtype)
Hooks.on("renderJournalEntryPageSheet", QuickEncounter.onRenderJournalEntryPageSheetV14)
//v14: close the cached QESheet companion popup when the page sheet closes
Hooks.on("closeJournalEntryPageSheet", async (app) => {
    if (!game.user.isGM) {return;}
    if (app.qeDialog) {
        app.qeDialog.close();
        delete app.qeDialog;
    }
    if (app.document) {
        delete app.document.clickedNote;
    }
})
//Don't have to worry about Tutorial (deal with that on close Journal Entry)
Hooks.on('closeJournalPageSheet', async (journalPageSheet, html) => {
    if (!game.user.isGM) {return;}
    const journalEntryPage = journalPageSheet.object; 

    //v0.6.1: If there's a QE dialog open, close that too
    if (journalPageSheet.qeDialog) {
        journalPageSheet.qeDialog.close();
        delete journalPageSheet.qeDialog;
    }
    delete journalEntryPage.clickedNote;
});


Hooks.on("getJournalSheetHeaderButtons", QuickEncounter.getJournalSheetHeaderButtons);
Hooks.on("init", QuickEncounter.init);
Hooks.on('getSceneControlButtons', QuickEncounter.getSceneControlButtons);
Hooks.on('renderTokenHUD', QuickEncounter.onRenderTokenHUD);
Hooks.on("deleteCombat", (combat, options, userId) => {
    QuickEncounter.onDeleteCombat(combat, options, userId);
});

//0.9.1a: (from ironmonk88) Add a QE (crossed swords) control to the command palette for Monk's Enhanced Journal
Hooks.on("activateControls", (journal, controls) => {
	controls.push({id: 'quickencounter', text: "Quick Encounter", icon: QuickEncounter.isFoundryV14Plus ? 'fa-hand-fist' : 'fa-swords', conditional: game.user.isGM, callback: QuickEncounter.runAddOrCreate.bind(journal?.subsheet)});
});

//v14 run trigger: double-clicking a Quick Encounter Map Note runs the encounter (places tokens +
//adds to the Combat Tracker), instead of opening the v14 ApplicationV2 journal whose in-sheet
//"Run Quick Encounter" button no longer renders. Non-QE notes keep their default behaviour.
//Registered in "setup" so libWrapper (a required dependency) is available.
Hooks.once("setup", () => {
    const NoteClass = CONFIG?.Note?.objectClass;
    if (!globalThis.libWrapper || !NoteClass?.prototype?._onClickLeft2) {return;}
    libWrapper.register("quick-encounters", "CONFIG.Note.objectClass.prototype._onClickLeft2", function (wrapped, ...args) {
        if (game.user.isGM) {
            const quickEncounter = QuickEncounter.quickEncounterFromNote(this);
            if (quickEncounter) {
                return quickEncounter.run(args[0]);
            }
        }
        return wrapped(...args);
    }, "MIXED");
});
}