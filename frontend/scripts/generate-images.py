#!/usr/bin/env python3
"""Generate Astra's product and tool illustrations with Google's Nano Banana
(Gemini image) model, then save them as optimised WebP/JPEG in public/images.

    GEMINI_API_KEY=... python3 scripts/generate-images.py            # all missing
    GEMINI_API_KEY=... python3 scripts/generate-images.py --force career

The key is read from the environment only and never printed. Set
GEMINI_IMAGE_MODEL to pick a model; otherwise the newest Nano Banana model the
key can use is chosen. Needs Pillow (MIT-CMU licence).
"""
import base64
import io
import json
import os
import ssl
import sys
import urllib.error
import urllib.request

from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', 'public', 'images')
API = 'https://generativelanguage.googleapis.com/v1beta'
# python.org builds on macOS ship without system CAs; use the OS bundle when present.
CTX = ssl.create_default_context(cafile='/etc/ssl/cert.pem') if os.path.exists('/etc/ssl/cert.pem') else None
PREFERRED = ['gemini-3-pro-image', 'gemini-3-flash-image', 'gemini-2.5-flash-image']

STYLE = (
    'Editorial illustration in the style of a refined Indian miniature painting crossed with modern flat print. '
    'Warm palette: saffron brown #944600, antique gold #D4AF37, kumkum red #8B261D, sand #B59F8A, '
    'slate blue #4a607a accents, on warm ivory handmade paper #FCF9F4 with subtle fibre texture. '
    'Fine gold linework, gentle grain, calm and premium, generous empty space around the subject. '
    'Absolutely no text, letters, numbers, logos, watermarks or signatures. No human faces in close-up.'
)

IMAGES = {
    'full-horoscope': ('offers/full-horoscope.webp', '4:3', (1200, 900),
                       'An open palm-leaf manuscript bundle with wooden covers and string, lying over a square North-Indian birth chart diagram drawn in gold, with tiny planet symbols and a small brass oil lamp.'),
    'career': ('offers/career.webp', '4:3', (1200, 900),
               'A rising sun behind a gentle path of stone steps climbing upward, a closed account ledger and a brass pen-stand at the foot of the steps.'),
    'love-marriage': ('offers/love-marriage.webp', '4:3', (1200, 900),
                      'Two lotus flowers on one pond joined by a marigold garland, a crescent moon and Venus as a bright star above.'),
    'money-wealth': ('offers/money-wealth.webp', '4:3', (1200, 900),
                     'A small brass kalash pot with mango leaves and a coconut, a few gold coins beside it and a lit diya, symbolising steady prosperity.'),
    'consultation': ('offers/consultation.webp', '4:3', (1200, 900),
                     'A low wooden astrologer\'s desk seen from above: an open book, a hand-drawn birth chart, a brass lamp, a cup of chai and a phone, inviting and quiet.'),
    'tool-horoscope': ('tools/horoscope.webp', '1:1', (720, 720),
                       'A circular zodiac wheel with the twelve sign symbols as small gold emblems around a glowing sun.'),
    'tool-kundali': ('tools/kundali.webp', '1:1', (720, 720),
                     'A diamond-shaped North-Indian birth chart grid in gold with planet glyphs placed in its houses.'),
    'tool-panchang': ('tools/panchang.webp', '1:1', (720, 720),
                      'A traditional almanac page with the moon in phases across the top and a sunrise over a temple silhouette.'),
    'tool-muhurat': ('tools/muhurat.webp', '1:1', (720, 720),
                     'An ornate brass water clock (ghati) beside a marigold garland and a doorway decorated with a torana.'),
    'tool-matching': ('tools/matching.webp', '1:1', (720, 720),
                      'Two intertwined birth-chart circles in gold forming a soft knot, with eight small dots around them.'),
    'og': ('og/astra-og.jpg', '16:9', (1200, 630),
           'A wide composition: on the left an open palm-leaf manuscript, in the centre a gold zodiac wheel, on the right a brass diya; '
           'leave the right third of the image calm and nearly empty.'),
}


def request(url, body=None):
    key = os.environ.get('GEMINI_API_KEY')
    if not key:
        sys.exit('Set GEMINI_API_KEY first.')
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body else None,
                                 headers={'x-goog-api-key': key, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=180, context=CTX) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        detail = json.load(e).get('error', {})
        sys.exit(f'Gemini API {e.code} {detail.get("status", "")}: {detail.get("message", "")[:200]}')


def pick_model():
    if os.environ.get('GEMINI_IMAGE_MODEL'):
        return os.environ['GEMINI_IMAGE_MODEL']
    names = [m['name'].split('/')[-1] for m in request(f'{API}/models?pageSize=500').get('models', [])
             if 'generateContent' in m.get('supportedGenerationMethods', [])]
    for want in PREFERRED:
        hits = sorted(n for n in names if n.startswith(want))
        if hits:
            stable = [n for n in hits if 'preview' not in n]
            return (stable or hits)[-1]
    image = [n for n in names if 'image' in n]
    if image:
        return image[-1]
    sys.exit('No Gemini image model is available for this key.')


def generate(model, prompt, aspect):
    body = {
        'contents': [{'parts': [{'text': f'{prompt} {STYLE}'}]}],
        'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': aspect}},
    }
    res = request(f'{API}/models/{model}:generateContent', body)
    for part in res.get('candidates', [{}])[0].get('content', {}).get('parts', []):
        data = part.get('inlineData') or part.get('inline_data')
        if data:
            return Image.open(io.BytesIO(base64.b64decode(data['data']))).convert('RGB')
    sys.exit(f'No image returned: {json.dumps(res)[:300]}')


def fit(img, size):
    w, h = size
    scale = max(w / img.width, h / img.height)
    img = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    left, top = (img.width - w) // 2, (img.height - h) // 2
    return img.crop((left, top, left + w, top + h))


def main():
    force = '--force' in sys.argv
    only = [a for a in sys.argv[1:] if not a.startswith('--')]
    model = pick_model()
    print(f'model: {model}')
    for name, (rel, aspect, size, prompt) in IMAGES.items():
        if only and name not in only:
            continue
        out = os.path.join(ROOT, rel)
        if os.path.exists(out) and not force and not only:
            print(f'skip {rel} (exists)')
            continue
        os.makedirs(os.path.dirname(out), exist_ok=True)
        img = fit(generate(model, prompt, aspect), size)
        if out.endswith('.webp'):
            img.save(out, 'WEBP', quality=80, method=6)
        else:
            img.save(out, 'JPEG', quality=84, optimize=True, progressive=True)
        print(f'wrote {rel} ({os.path.getsize(out) // 1024} KB)')


if __name__ == '__main__':
    main()
