<!-- workline
sources: [fdroid-metadata.yml, docs/fdroid/FDROID_SUBMISSION.txt, android/variables.gradle, android/app/src/main/AndroidManifest.xml, LICENSE]
checked: 0747261
weighed: 5506a13f26a9
-->
# 🚀 Submit to F-Droid NOW!

**Date**: 2025-10-24 14:10 UTC+02  
**Status**: ✅ Ready to submit

---

## ✅ Pre-Submission Checklist

- [x] Code pushed to GitHub ✅
- [x] Tag v1.0.0 pushed ✅
- [x] LICENSE (MIT) present ✅
- [x] F-Droid metadata complete (EN + FR) ✅
- [x] Screenshots added (8 total) ✅
- [x] No proprietary dependencies ✅
- [x] App builds successfully ✅
- [x] Clean commit history ✅

**Everything is ready!** 🎉

---

## 🎯 Submit to F-Droid - Step by Step

### Step 1: Go to F-Droid RFP (Request For Packaging)

Click here: **https://gitlab.com/fdroid/rfp/-/issues/new**

### Step 2: Fill the Form

**Title**:
```
ReverseSing - Record and reverse audio
```

**Description**: Copy-paste from `FDROID_SUBMISSION.txt`

Or use this quick version:

```
### Application

**Name**: ReverseSing
**Package**: com.jn0v.reversesing
**Description**: Record your voice and play it backwards
**License**: MIT
**Source Code**: https://github.com/JN0V/reversesing
**Issue Tracker**: https://github.com/JN0V/reversesing/issues

### Why this app should be added

ReverseSing is a unique, simple, and privacy-respecting audio recording app that allows users to play their recordings in reverse.

**Key Features:**
- One-tap audio recording
- Play recordings forward or backwards
- Automatic persistent storage
- Bilingual interface (English/French)
- Beautiful modern UI with waveform visualization

**Why F-Droid Users Will Love It:**
- 100% open source (MIT License)
- No ads, no tracking, no analytics
- No proprietary dependencies
- Uses only RECORD_AUDIO permission
- Small size (~4 MB)
- Fully functional offline
- Privacy-first design

**Additional Info:**
- Category: Multimedia
- Anti-Features: None
- Build: Gradle + Capacitor
- Min SDK: 22 (Android 5.1)
- Target SDK: 34 (Android 14)

Complete F-Droid metadata included (EN + FR) with screenshots.

Thank you for considering ReverseSing for F-Droid!
```

### Step 3: Add Labels (if available)

Select:
- `app submission`
- `new app`

### Step 4: Submit!

Click **"Create issue"**

---

## 📊 What Happens Next

### Timeline:

1. **Your submission**: Today ✅
2. **Bot checks**: Within hours
3. **Community review**: 1-7 days
4. **Maintainer review**: 1-14 days
5. **First build**: 1-3 days
6. **Published**: Total **2-4 weeks**

### Process:

```
You submit RFP
    ↓
F-Droid bot validates repo
    ↓
Community discusses
    ↓
Maintainer approves
    ↓
F-Droid builds from source
    ↓
Build verification
    ↓
Published to F-Droid! 🎉
    ↓
Auto-updates on new tags
```

---

## 🔗 Important Links

| Resource | URL |
|----------|-----|
| **Submit RFP** | https://gitlab.com/fdroid/rfp/-/issues/new |
| **Your Repo** | https://github.com/JN0V/reversesing |
| **Release** | https://github.com/JN0V/reversesing/releases/tag/v1.0.0 |
| **F-Droid Forum** | https://forum.f-droid.org |

---

## 📝 After Submission

### Track Your Submission:

After creating the issue, you'll get a URL like:
`https://gitlab.com/fdroid/rfp/-/issues/XXXX`

**Bookmark it** to track progress!

### Respond to Feedback:

F-Droid maintainers may ask questions:
- Check your GitLab notifications
- Respond promptly
- Be helpful and friendly

### Monitor Build:

Once accepted, F-Droid will build your app:
- Watch for build status
- Check build logs if issues arise
- They build from source (not your APK)

---

## 🎉 After F-Droid Acceptance

### 1. Add F-Droid Badge to README

```markdown
## 📦 Download

### F-Droid
[<img src="https://fdroid.gitlab.io/artwork/badge/get-it-on.png" 
     alt="Get it on F-Droid" height="80">](https://f-droid.org/packages/com.jn0v.reversesing)
```

### 2. Announce!

Share on:
- Reddit: r/fdroid, r/opensource, r/Android
- Mastodon
- Twitter/X
- Your blog/website

### 3. Maintain

For future updates:
```bash
# Update version in package.json
# Update CHANGELOG.md
# Commit changes
git add .
git commit -m "Release v1.0.1"
git tag -a v1.0.1 -m "Release v1.0.1"
git push origin main
git push origin v1.0.1
```

F-Droid will **auto-detect** and build new versions! 🚀

---

## 🎯 Quick Submit Checklist

Before clicking "Create issue":

- [ ] Title: "ReverseSing - Record and reverse audio"
- [ ] Description: Copy from FDROID_SUBMISSION.txt
- [ ] Checked: "app submission" label (if available)
- [ ] Verified: GitHub URL is correct
- [ ] Ready to respond to questions

---

## 🆘 Troubleshooting

### Issue: RFP rejected

**Reasons**:
- Proprietary dependencies → We have none ✅
- Anti-features → We have none ✅
- Build fails → Test locally first
- Duplicate app → None exists for reverse audio

**Solution**: Respond with clarifications

### Issue: Build fails on F-Droid

**Common causes**:
- Missing dependencies → All in package.json ✅
- Network access during build → Not needed ✅
- Gradle issues → Standard Android build ✅

**Solution**: Check build logs, fix, push new commit

---

## 📞 Getting Help

### F-Droid Community:

- **Forum**: https://forum.f-droid.org
- **Matrix**: #fdroid:f-droid.org
- **IRC**: #fdroid on OFTC

They're friendly and helpful! 💚

---

## 🎊 Summary

**You're all set!**

1. ✅ Code on GitHub
2. ✅ Screenshots ready
3. ✅ Metadata complete
4. ✅ License added

**Next step**: Click this link and submit!

👉 **https://gitlab.com/fdroid/rfp/-/issues/new**

Copy-paste from `FDROID_SUBMISSION.txt` and click "Create issue"!

---

**Good luck! ReverseSing will be on F-Droid soon! 🎉**
