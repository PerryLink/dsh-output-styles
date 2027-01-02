# dsh-output-styles

> रनटाइम पर मॉडल की आउटपुट शैली बदलें—एक बार `/style concise` चलाएं और आगे के सभी उत्तर संक्षिप्त रहें।

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-output-styles?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-output-styles) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-output-styles/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-output-styles/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-output-styles?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-output-styles) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-output-styles?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-output-styles?ref=badge)

```sh
dsh plugin --profile web add dsh-output-styles
```

> सामुदायिक प्लगइन, DeepSeek से संबद्ध नहीं। मुख्य रिपॉजिटरी: [PerryLink/dsh-output-styles](https://github.com/PerryLink/dsh-output-styles) ([Gitee मिरर](https://gitee.com/perrylink/dsh-output-styles))।

![dsh-output-styles वास्तविक स्क्रीनशॉट: DSH वेब UI में Off और छह अंतर्निहित आउटपुट शैलियों के साथ खुला /style पिकर](docs/assets/dsh-output-styles-style-picker-2026-12-13.png)

*वास्तविक कैप्चर (2026-12-13, DSH `dsh-v0.3.0-rc.1`): लाइव सत्र में `/style` टाइप करने पर `concise` सक्रिय के साथ `popupSelect` पिकर खुलता है।*

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **19,467** (2026-08-14 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-08-14:2026-12-21/dsh-output-styles); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## परिचय

`dsh-output-styles` DeepSeek Harness में Claude Code का `outputStyles` वर्कफ़्लो लाता है। आउटपुट शैलियां सादी Markdown फ़ाइलों के रूप में रहती हैं, 6 अंतर्निहित प्रीसेट के साथ आती हैं, `/style` और वेब पिकर के माध्यम से प्रति-सत्र सहेजी जाती हैं, और `output.render.*` प्रेज़ेंटर रजिस्ट्री व `/transcript` एक्सपोर्ट कमांड के साथ हर सिस्टम प्रॉम्प्ट असेंबली में जुड़ती हैं।

## त्वरित शुरुआत

1. लक्ष्य प्रोफ़ाइल में प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile web add dsh-output-styles
```

2. DSH प्रोफ़ाइल को पुनरारंभ करें।
3. वेब पिकर खोलने के लिए कंपोज़र में `/style` टाइप करें, या सक्रिय सत्र को सीधे बदलने के लिए `/style concise` चलाएं।

## मुख्य क्षमताएं

- **6 अंतर्निहित प्रीसेट + कस्टम Markdown शैलियां**: `concise`, `explanatory`, `formal`, `learning`, `proactive`, और `step-by-step` शामिल हैं, साथ ही `stylesDir` से कस्टम `.md` शैली फ़ाइलों का लाइव रीलोड।
- **प्रति-सत्र स्थायित्व और प्रॉम्प्ट इंजेक्शन**: सक्रिय चयन को `output_style` स्टोरेज डोमेन में सहेजता है और सत्रों के बीच रिसाव के बिना प्रत्येक टर्न पर `systemPrompt.section()` (डिफ़ॉल्ट क्रम `90`) से इंजेक्ट करता है।
- **प्रेज़ेंटर रजिस्ट्री और सशर्त नियम**: `output.render.*` प्रेज़ेंटर पंजीकरण और `rules` मिलान उपलब्ध कराता है; `defaultStyle` और `rules` दोनों वेब सेटिंग्स से लाइव संपादन योग्य हैं।
- **संगतता और ट्रांसक्रिप्ट एक्सपोर्ट**: `compatJson: true` लीगेसी JSON कॉन्फ़िग पढ़ने का समर्थन करता है और Markdown/HTML एक्सपोर्ट के लिए `/transcript` देता है (`--save` के लिए अनुमोदन आवश्यक)।

## कार्यप्रणाली

![dsh-output-styles वर्कफ़्लो: stylesDir अंतर्निहित व कस्टम Markdown शैलियां लोड करता है, /style output_style स्टोरेज डोमेन में लिखता है, और systemPrompt.section क्रम से निर्देश इंजेक्ट करता है](docs/assets/dsh-output-styles-flow-v5-light.svg)

स्टार्टअप पर प्लगइन अंतर्निहित प्रीसेट और `stylesDir` से Markdown फ़ाइलें लोड करता है (`watchStyles` सक्षम होने पर बदलावों की निगरानी करता है)। `/style` से शैली चुनने पर वह `output_style` डोमेन में सहेजी जाती है ताकि हर अगले टर्न में `sectionOrder` पर संबंधित निर्देश इंजेक्ट हों।

## कमांड, टूल और UI

| सतह | प्रकार | उद्देश्य |
|---|---|---|
| `/style` | स्लैश कमांड + Web `popupSelect` | शैली पिकर खोलता है या सीधे नामित शैली / बंद पर स्विच करता है |
| `/transcript` | स्लैश कमांड | वर्तमान सत्र को Markdown या HTML के रूप में एक्सपोर्ट करता है (`--save` को अनुमोदन चाहिए) |
| `output.render.*` | प्रेज़ेंटर रजिस्ट्री | नियमों के माध्यम से कस्टम आउटपुट प्रेज़ेंटर पंजीकृत और प्रेषित करता है |

## कॉन्फ़िगरेशन

नीचे 8 सबसे सामान्य कॉन्फ़िगरेशन कुंजियां दी गई हैं। सभी 11 कुंजियों, प्रकारों और डिफ़ॉल्ट के लिए [docs/configuration.md](docs/configuration.md) देखें।

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
|---|---|---|---|
| `stylesDir` | `string` | `".dsh/styles"` | कस्टम Markdown शैली फ़ाइलों वाली निर्देशिका |
| `maxStyleChars` | `number` | `8000` | सिस्टम प्रॉम्प्ट में प्रति शैली इंजेक्ट किए जाने वाले अधिकतम वर्ण |
| `defaultStyle` | `string` | `""` | नए सत्रों पर लागू डिफ़ॉल्ट शैली (वेब में लाइव संपादन योग्य) |
| `compatJson` | `boolean` | `true` | लीगेसी JSON शैली कॉन्फ़िग पढ़ने की संगतता सक्षम करें |
| `sectionOrder` | `number` | `90` | `systemPrompt.section()` द्वारा इंजेक्शन का क्रम भार |
| `includeBuiltins` | `boolean` | `true` | 6 अंतर्निहित आउटपुट शैलियां शामिल करें |
| `watchStyles` | `boolean` | `true` | फ़ाइल बदलावों पर लाइव रीलोड के लिए `stylesDir` की निगरानी करें |
| `rules` | `object[]` | `[]` | प्रेज़ेंटर/शैलियों के लिए सशर्त मिलान नियम (वेब में लाइव संपादन योग्य) |

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **घोषित अनुमतियां**: `fs:read`, `fs:write`, `fs:watch`, `storage:read`, `storage:write`, `settings:read`।
- **अनुमोदन-नियंत्रित डिस्क लेखन**: `/transcript --save` से ट्रांसक्रिप्ट सहेजने के लिए स्पष्ट उपयोगकर्ता अनुमोदन आवश्यक है।
- **संदर्भ बजट सुरक्षा**: `maxStyleChars` से अधिक लंबी कस्टम शैलियों को प्रॉम्प्ट बजट बचाने के लिए छोटा कर दिया जाता है।

## संगतता

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · प्रोटोकॉल `harness-profile` · लाइसेंस `Apache-2.0`
<!-- automd:compat -->

## एक्सटेंशन और उन्नत उपयोग

- **टीम शैली पुस्तकालय**: `watchStyles: true` के साथ `stylesDir` में `<name>.md` फ़ाइलें जोड़ें; प्रोफ़ाइल पुनरारंभ किए बिना नई शैलियां तुरंत `/style` में दिखती हैं।
- **लाइव ट्यूनिंग**: चलते सत्र में टोन या प्रेज़ेंटर रूटिंग बदलने के लिए सीधे वेब सेटिंग्स में `defaultStyle` या `rules` समायोजित करें।

## सामान्य प्रश्न (FAQ)

**प्र: क्या `/style` बदलने से बातचीत के पुराने संदेश बदल जाते हैं?**
नहीं। शैली निर्देश केवल आगे के टर्न की सिस्टम प्रॉम्प्ट असेंबली पर लागू होते हैं।

**प्र: मैं मॉडल के डिफ़ॉल्ट व्यवहार पर कैसे लौटूं?**
`/style` चलाएं और सत्र का `output_style` ओवरराइड हटाने के लिए "Off (default)" चुनें।

## इकोसिस्टम और अंतरसंचालनीयता

`dsh-output-styles` PerryLink DSH प्लगइन परिवार का हिस्सा है और `dsh-composer-history` तथा `dsh-translate` के साथ सहजता से काम करता है। सभी 99 प्लगइन की सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) लाइसेंस के अंतर्गत उपलब्ध।

<!-- automd:footer -->
