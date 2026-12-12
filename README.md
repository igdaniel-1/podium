# podium
### the marketing platform where grit meets glam

the [app](https://podiumm.base44.app/) is live on base44

### Built for the localhost:NYC x Base44 Madison Avenue Media & Advertising Hackathon
More info on the hackathon [here](https://localhost-nyc.com/hackathons/madison-avenue-the-media-and-advertising-hackathon-powered-b).

## video demo
Click to Play (opens new page)


[![Watch the demo](image.png)]([https://drive.google.com/file/d/1rAt8noJlOjkZhd_CKiujaat4O3Tz4XtV/preview])
For the link to the video demo of the application, click [here](https://drive.google.com/file/d/1eyK5r6U53_629ElecI6n4bfW_i4ywR-w/view?usp=sharing).


## Results
![Angel Reese](angelreese.png "Angel Reese")
![Archived Campaigns](archive.png "Archived Campaigns")



## Run locally

```bash
npm ci
base44 login   # one-time per machine
base44 link    # one-time per clone
base44 dev     # local backend + app together
```

## Build and publish

```bash
npm run build         # -> dist/client (assets) + dist/server (the Worker)
base44 deploy         # or publish from the Base44 builder
```
