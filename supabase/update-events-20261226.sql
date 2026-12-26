-- Event details from IGNITION-2K27-Events.xlsx, received 26 December 2026.
-- Run once in the Supabase SQL Editor. Changes only the fields listed for each event.
-- Posters, payment QR, deadlines and open/closed state stay as they are.
-- Running it again later would undo newer dashboard edits to these fields.
do $$
declare
 changes jsonb:=$json${
 "telugu-ammayi-telugu-abbayi": {
  "venue": "Mechanical Department",
  "rules": "Traditional Telugu attire is mandatory.\nStrictly follow round time limits.\nJudged on confidence, culture, and presentation.",
  "coordinators": "D.CHAITANYA · 7093836383",
  "size": 2,
  "description": "Includes 3 rounds: ramp walk, talk show and traditional importance.",
  "fee": 50,
  "feeLabel": "₹50 · Person or duo"
 },
 "find-the-culprit": {
  "name": "THE LAST CLUE",
  "venue": "Mechanical Department",
  "rules": "Teams of 2 to 4 members only.\nTampering with clues leads to disqualification.\nFirst team to finish wins.",
  "coordinators": "BALAJI GELLA · 8309955996",
  "day": "05 Jan 2027",
  "size": 4,
  "feeLabel": "₹100 per team"
 },
 "mock-parliament": {
  "venue": "Mechanical Department",
  "rules": "Formal or traditional attire is preferable.\nSpeak in any official Indian language.\nMaintain strict parliamentary decorum and timing.",
  "coordinators": "MOURYA SAI.L · 9052182214",
  "day": "04 Jan 2027",
  "limit": 60
 },
 "e-sports": {
  "venue": "Mechanical Department",
  "rules": "4-player squads; emulators/triggers are banned.\nHacks or teaming cause instant disqualification.",
  "coordinators": "VENKATESH · 9398068562",
  "day": "05–06 Jan 2027",
  "limit": 200,
  "size": 4
 },
 "screening": {
  "venue": "Mechanical Department",
  "rules": "Entry allowed with valid pass only.\nKeep mobile phones on silent mode.\nScreen recording is strictly prohibited.",
  "coordinators": "K. CHARAN RAJ",
  "day": "06 Jan 2027",
  "limit": 200,
  "fee": 50,
  "feeLabel": "₹50"
 },
 "arts-and-crafts-technical-theme": {
  "venue": "Mechanical Department",
  "rules": "A3 sheets provided; bring your stationery.\nArtwork must match the given theme.",
  "coordinators": "R. SRI RAM · 9030428217",
  "limit": 60
 },
 "mind-clash": {
  "venue": "Mechanical Department",
  "rules": "Follow speaking and rebuttal time limits.\nKeep arguments respectful and fact-based.\nJudges' decision is final and binding.",
  "coordinators": "GOWRI SHANKAR · 8500282027",
  "day": "05 Jan 2027",
  "limit": 70
 },
 "cad-clash": {
  "venue": "Mechanical Department",
  "rules": "Model the given drawing within time.\nCollege systems provided; USBs are banned.\nJudged on accuracy and completion speed.",
  "coordinators": "B. GAUTHAM · 7416952324",
  "day": "04 Jan 2027",
  "limit": 80,
  "prize": "CERTIFICATE"
 },
 "guess-the-car-logo": {
  "name": "GUESS THE LOGO",
  "venue": "Mechanical Department",
  "rules": "Individuals are allowed.\nMobile phones and gadgets are prohibited.\nQuizmaster’s decision is final.",
  "coordinators": "J.PRABHAS · 7702593116\nCH EMMANUEL · 9392480534",
  "day": "03 Jan 2027",
  "limit": 50,
  "prize": "CERTIFICATE"
 },
 "guess-the-components": {
  "venue": "Mechanical Department",
  "rules": "Identify mechanical parts within time limits.\nNo phones or reference materials allowed.\nBonus points for stating component functions.",
  "coordinators": "J. HEMACHALAM · 9199114594\nRAJ KUMAR · 7569184995",
  "day": "07 Jan 2027",
  "limit": 70,
  "prize": "CERTIFICATE"
 },
 "innovation-pitching-on-go-karts": {
  "venue": "Mechanical Department",
  "rules": "10-minute pitch plus 5-minute Q&A.\nBring a detailed presentation of the innovation.\nJudged on innovation, safety, and feasibility.",
  "coordinators": "J.B VINAY · 7989241206",
  "day": "04 Jan 2027",
  "limit": 70,
  "size": 4,
  "prize": "MOMENTO"
 },
 "project-expo": {
  "venue": "Mechanical Department",
  "rules": "Maximum 4 members per team.\nWorking prototype and abstract are mandatory.\nJudged on innovation and live demo.",
  "coordinators": "GOWTHAMI · 7075923600",
  "size": 4,
  "prize": "CERTIFICATE",
  "feeLabel": "₹50 per team"
 },
 "paper-presentations": {
  "venue": "Mechanical Department",
  "rules": "Must follow the format; maximum 2 authors.\n5-minute presentation and 2-minute Q&A.\nPlagiarism above 15% causes disqualification.",
  "coordinators": "SAHITI · 8897449773",
  "day": "03 Jan 2027",
  "size": 4,
  "prize": "CERTIFICATE"
 },
 "debate": {
  "venue": "Mechanical Department",
  "rules": "Follow speaking and rebuttal time limits.\nKeep arguments respectful and fact-based.\nJudges' decision is final and binding.",
  "coordinators": "SAGAR · 7075923600",
  "day": "04 Jan 2027",
  "prize": "CERTIFICATE"
 },
 "work-shop": {
  "venue": "Mechanical Department",
  "coordinators": "MAHENDRA · 9390541781",
  "day": "06 Jan 2027",
  "prize": "Participation certificate (no prize money)"
 },
 "unscripted": {
  "prize": "Participation certificate (no prize money)",
  "description": "An interactive entrepreneurship panel (10:00 AM–1:00 PM) featuring five entrepreneurs sharing their founder journeys, startup challenges and practical business insights. Students engage in an open Q&A and networking session."
 },
 "the-barter-race": {
  "description": "A two-hour entrepreneurship challenge where each duo receives ₹10 as starting capital and trades up through voluntary exchanges. The duo with the highest-value final item wins."
 },
 "bizquest": {
  "description": "An interactive individual business and innovation quiz featuring three rounds: Guess the Innovation, Guess the Startup and Pitch or Pass."
 },
 "robo-fifa": {
  "venue": "Mechanical Department",
  "rules": "One robot and one operator per team.\nEach team will receive one bot\nReport 15 minutes before match time.\nHighest goals at full time wins.",
  "coordinators": "P. VINAY · 8121766088\nVARUN · 9866078470",
  "day": "07–08 Jan 2027",
  "size": 0,
  "feeLabel": "₹300 per team"
 },
 "line-follower": {
  "venue": "Mechanical Department",
  "rules": "2 to 3 members per team.\nFully autonomous robot; no manual control.\nFastest accurate track run wins.",
  "coordinators": "P. VINAY · 8886546034\nAHAD KHAN · 8978805238",
  "day": "07–08 Jan 2027",
  "size": 3,
  "feeLabel": "₹300 per team"
 },
 "robo-race": {
  "venue": "Mechanical Department",
  "rules": "One robot and one operator allowed.\nHand touches incur time penalties.\nFastest track completion wins the race.",
  "coordinators": "P. HARISH · 7093171736\nR.VARUN · 9866078470",
  "day": "07–08 Jan 2027",
  "size": 0,
  "feeLabel": "₹300 per team"
 },
 "pick-and-place": {
  "venue": "Mechanical Department",
  "rules": "One operator controls the robotic arm.\nPlace blocks accurately within time limit.\nDropping blocks outside zones deducts points.",
  "coordinators": "K. SAI HARSHITH · 9154665375\nO.ANU SRI · 9391174977",
  "size": 0
 },
 "cad-workshop": {
  "venue": "Mechanical Department",
  "coordinators": "N. LAKSHMINATH · 9542855785\nMOHIT · 6281675751",
  "day": "05 Jan 2027",
  "description": "No prior CAD experience required. Covers 2D sketching, 3D modelling and industry-relevant skills."
 },
 "design-challenge": {
  "venue": "Mechanical Department",
  "rules": "Report technical issues to coordinators immediately.\nMaintain strict discipline during the event.\nJudges’ and coordinators’ decisions are final.",
  "coordinators": "P. VINAY · 8121766088\nAHAD KHAN · 8978805238",
  "day": "05 Jan 2027",
  "size": 0,
  "feeLabel": "₹100 per team"
 },
 "technical-quiz": {
  "venue": "Mechanical Department",
  "rules": "Individual participation only.\nElectronic gadgets are strictly prohibited.\nQuizmaster’s decision is final.",
  "coordinators": "M. KESAVA · 7702035565",
  "day": "05 Jan 2027"
 },
 "expert-session": {
  "venue": "Mechanical Department",
  "coordinators": "VISHNUVARDHAN · 7671899418"
 }
}$json$;
 catalog jsonb;
begin
 select data into strict catalog from public.ignite_catalog where id=1 for update;
 if exists(select from jsonb_object_keys(changes) k
  where not exists(select from jsonb_array_elements(catalog->'events') e where e->>'id'=k))
 then raise exception 'An event in this list no longer exists. Nothing was changed.'; end if;
 update public.ignite_catalog set data=jsonb_set(catalog,'{events}',(
  select jsonb_agg(e||coalesce(changes->(e->>'id'),'{}'::jsonb) order by n)
  from jsonb_array_elements(catalog->'events') with ordinality x(e,n))) where id=1;
end $$;

-- Check the result.
select e->>'name' as event, e->>'day' as day, e->>'feeLabel' as fee, e->>'size' as team_size, e->>'limit' as seats
from public.ignite_catalog, jsonb_array_elements(data->'events') e;
