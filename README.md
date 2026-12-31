# New Year 2027 - SMA Negeri 17 Makassar & Kost Rinny

Interactive New Year's Eve 2027 page featuring **SMA Negeri 17 Makassar** and **Kost Rinny**, a live countdown to January 1, 2027, nine animated friends in one pannable scene (everyone wearing a hijab except Mal), and real original-artist chorus clips.

## Run Locally
```bash
python3 -m http.server 4173
```
Open `http://localhost:4173`.

## Audio (Starts & Loops at the Chorus / Reff)
- Background track: **Last Christmas - Wham!** (starts on the first tap on the scene).
- Tapping a friend pauses the background track and plays her song's chorus automatically:
  1. **Alis** - Sewindu (Tulus) — `1nUS8-BTKUI` (starts `1:04`)
  2. **Mal** - Mr. Brightside (The Killers) — `gGdGFtwCNBE` (starts `1:02`)
  3. **Caca** - Negoro Angin (Denny Caknan) — `a5ohoOr__Uw` (starts `1:11`)
  4. **Del** - Overboard (Justin Bieber) — `VtkY7LsCSy8` (starts `0:48`)
  5. **Jara** - Wait (Maroon 5) — `TnCa71iUVxA` (starts `0:43`)
  6. **Nahdah** - Rein Me In (Sam Fender & Olivia Dean) — `5MB4Oce2fbs` (starts `3:02`)
  7. **Ara** - Secret Door (Arctic Monkeys) — `ly136V-sKH0` (starts `2:10`)
  8. **Azkha** - Just a Friend to You (Meghan Trainor) — `w_G9VxIctjg` (starts `0:40`)
  9. **Nana** - Last Night on Earth (Green Day) — `BzWo-VxJU5I` (starts `0:48`)

To fine-tune any song's exact reff start/end timestamp (in seconds), edit `startSeconds` and `endSeconds` in [`js/members.js`](js/members.js).
You can also place local MP3 files in an `audio/` folder (`last-christmas.mp3`, `alis.mp3`, etc.) to play offline instead.

## Controls
No buttons on screen. Tap items directly:
- **Friend**: zoom in and play her chorus; tap outside to zoom out and resume *Last Christmas*.
- **Sky**: launch fireworks.
- **Firecracker box**: trigger firecrackers.
- **BBQ grill**: embers and smoke.
- **Ring light tripod**: toggle group dance.
- **Flag / school entrance / Kost Rinny**: subtle ambient effects.
- **Mobile**: full-height view; swipe freely left, right, up, and down across the scene.
