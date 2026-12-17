# Light plot

A simple tool for drawing theatre lighting plots in your browser. Hang lights on pipes, set their channel, color and focus, and print or export the plot. Your work saves itself as you go.

**Open it here: <https://ohk2110mf.github.io/light-plot/>**

There's nothing to install. It works in Chrome, Safari, Edge and Firefox. It also opens on phones and tablets, but it's easiest on a computer with a mouse or trackpad.

---

## Getting started

When you first open the site, you'll see a sample plot to explore. To start your own, click **Plots** › **New blank plot**.

**Hang a light.** Click a light type in the list on the left, then click a pipe. Keep clicking to hang more. Press **Esc** when you're done.

**Change a light.** Click it, then use the panel on the right to set its type, channel, color, focus area and purpose. To change several at once, shift-click them, or hold Shift and drag a box around them.

**Move things.** Drag a light along its pipe or onto another pipe. You can also nudge it with the arrow keys. Hold **Option** (Alt on Windows) while dragging to move freely without snapping.

**Pipes and positions.** Click **Pipe / position** to add one. To select a pipe, click its name or a bare stretch of pipe. You can then rename it, set its distance from the plaster line and its length, or rotate it. Rotate a pipe 90° for a boom or ladder. Its lights turn with it.

**Custom lights.** If a light you own isn't in the list, click **+ Custom light…**. Give it a name, choose how it's drawn and its beam angle, and optionally a short tag such as "LED".

**Set pieces and other items.** Use **Shape / set piece** for platforms, walls, columns, speakers, a tech table or anything else. Use **Focus area** to mark areas on stage.

**Channel hookup.** The **Channel hookup** tab lists every light in a table you can edit and sort. Click **Show** on any row to find that light on the plot.

**Show & stage.** Fill in the show name, venue, lighting designer and master electrician. These appear in the plot's title block. This tab also sets up the stage (proscenium, thrust or black box) and the house: seating rows, aisles, curved rows, orchestra pit, balcony and control booth.

## Saving your work

You never need to press Save.

- **On this computer:** every change saves in your browser straight away, so reloading or closing the tab doesn't lose anything.
- **In your account:** click **Sign in** and enter your email. You'll get a sign-in link: open it in the same browser you asked for it from, because it won't work anywhere else. If you made plots on this computer before signing in, the site asks before adding them to your account. Each account keeps up to 100 plots of up to about 1 MB each, which is far more than a normal plot needs. Once you're signed in, your plots also save to your account, and your latest plot opens on any computer you sign in on.
- **Earlier versions:** click the **Saved** label at the top to see snapshots taken every few minutes while you work, and restore one if you need to.

**Your school's plots:** if you sign in with a school email the site knows (for example @saes.org), **Plots** also lists the plots your schoolmates have shared. **Open a copy** gives you your own copy to change; the original stays theirs. Your plots are shared with your school too, unless you turn off **Visible to everyone at @…** on the **Show & stage** tab. Schoolmates see your email address next to plots you share.

**Signing out:** click your name at the top, then **Sign out and remove my plots from this computer**. That's the right choice on a shared computer (a lab or classroom), and your plots stay safe in your account. If a plot hasn't uploaded yet, for example because you're offline, it stays on the computer, hidden from others, until you sign in again. On your own computer you can pick **Sign out, but keep my plots here** instead.

**Working offline:** if you lose internet, keep working. Everything saves on the computer and uploads to your account when you reconnect.

## Sharing, printing and backups

Click **Export** to:

- download the plot as a **PNG** image or an **SVG** drawing;
- download the **channel hookup** as a CSV, which opens in Excel, Numbers, Google Sheets or Lightwright;
- download a **plot file** (`.lightplot.json`). This is a complete backup you can keep, email, or open later from **Plots** › **Open a file…**;
- **print** the plot, or choose **Save as PDF** in the print dialog.

## Keyboard shortcuts

| Action | Mac | Windows |
| --- | --- | --- |
| Undo / redo | ⌘Z / ⇧⌘Z | Ctrl+Z / Ctrl+Y |
| Duplicate | ⌘D | Ctrl+D |
| Delete | Delete | Delete |
| Select all lights | ⌘A | Ctrl+A |
| Rotate a light | R | R |
| Rotate a pipe 15° | R (with the pipe selected) | R |
| Nudge | Arrow keys (Shift for bigger steps) | Arrow keys |
| Fit the plot on screen | F | F |
| Zoom | Pinch, ⌘ + scroll, or + and − | Ctrl + scroll, or + and − |
| Stop hanging lights | Esc | Esc |

## Privacy

Other people using the site can't see your plots. When you sign in, the site's account service ([Supabase](https://supabase.com)) keeps your email address and the plots you save. The person who runs the site can see that database, as with any website. If the site uses a sign-in check, [Cloudflare Turnstile](https://www.cloudflare.com/products/turnstile/) runs it when you ask for a sign-in link, to tell people from scripts. Plots saved in your browser stay on that computer until you remove them.

---

Running your own copy of this site? See [SETUP.md](SETUP.md).
