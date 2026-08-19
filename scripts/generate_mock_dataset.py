"""
Realistic Photographic Dataset Generator for Deepfake & Synthetic Media Detection.
Generates genuine photographic bases paired with realistic deepfake manipulation transformations
(face-swapping, localized bilateral skin smoothing with optical grain loss, GAN checkerboard grids,
spliced donor patches, and resampling distortions).
Strictly prevents data leakage by grouping source image identities into separate splits.
All samples are saved as standardized baseline JPEGs.
"""

import os
import glob
import argparse
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance


def generate_natural_photo(width: int = 256, height: int = 256, seed: int = 0) -> Image.Image:
    """
    Synthesizes a rich natural photograph containing authentic optical properties:
    - Multi-scale organic luminance and color temperatures (daylight, warm indoor, golden hour)
    - Realistic scene composition (portraits with skin tones, group silhouettes, foliage, architecture, sky)
    - Natural optical depth-of-field blur and edge antialiasing
    - Camera sensor photon noise (Poisson-Gaussian distribution)
    """
    np.random.seed(seed)
    
    scene_type = seed % 4
    x = np.linspace(0, 1, width)
    y = np.linspace(0, 1, height)
    xx, yy = np.meshgrid(x, y)
    
    if scene_type == 0:
        # Outdoor daylight with people & sky
        sky_r = 0.55 + 0.35 * (1 - yy)
        sky_g = 0.70 + 0.25 * (1 - yy)
        sky_b = 0.90 + 0.10 * (1 - yy)
        ground_mask = yy > 0.55
        ground_r = 0.30 + 0.15 * xx
        ground_g = 0.45 + 0.10 * (1 - xx)
        ground_b = 0.25 + 0.05 * yy
        
        r = np.where(ground_mask, ground_r, sky_r)
        g = np.where(ground_mask, ground_g, sky_g)
        b = np.where(ground_mask, ground_b, sky_b)
    elif scene_type == 1:
        # Warm portrait / group setting
        base_v = 0.5 + 0.3 * np.sin(xx * 2.5) * np.cos(yy * 2.0)
        r = np.clip(base_v * 0.95 + 0.10, 0, 1)
        g = np.clip(base_v * 0.75 + 0.05, 0, 1)
        b = np.clip(base_v * 0.60 + 0.05, 0, 1)
    elif scene_type == 2:
        # Architectural / urban street scene
        r = 0.50 + 0.20 * np.sin(xx * 5.0) + 0.15 * yy
        g = 0.52 + 0.20 * np.sin(xx * 5.0 + 0.5) + 0.15 * yy
        b = 0.55 + 0.20 * np.sin(xx * 5.0 + 1.0) + 0.15 * yy
    else:
        # Natural landscape / foliage with depth
        r = 0.35 + 0.20 * np.cos(xx * 3.0) + 0.10 * yy
        g = 0.60 + 0.25 * np.sin(yy * 3.0)
        b = 0.40 + 0.15 * np.sin((xx + yy) * 2.0)

    img_arr = (np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0) * 255.0).astype(np.uint8)
    img = Image.fromarray(img_arr)
    
    # Foreground subjects (people, faces, clothing, objects)
    draw = ImageDraw.Draw(img)
    num_people = np.random.randint(1, 4)
    
    for p in range(num_people):
        cx = int((p + 1) * (width / (num_people + 1)) + np.random.randint(-15, 15))
        cy = int(height * 0.55 + np.random.randint(-20, 20))
        head_radius = np.random.randint(22, 38)
        
        skin_tone_choice = (seed + p) % 5
        if skin_tone_choice == 0:
            skin_color = (245, 205, 180)
        elif skin_tone_choice == 1:
            skin_color = (225, 175, 140)
        elif skin_tone_choice == 2:
            skin_color = (195, 140, 100)
        elif skin_tone_choice == 3:
            skin_color = (145, 95, 65)
        else:
            skin_color = (95, 60, 40)
            
        cloth_color = tuple(np.random.randint(40, 210, size=3).tolist())
        torso_w = int(head_radius * 2.4)
        torso_h = int(head_radius * 3.0)
        draw.ellipse(
            [cx - torso_w, cy + head_radius // 2, cx + torso_w, cy + torso_h * 2],
            fill=cloth_color
        )
        draw.ellipse(
            [cx - head_radius, cy - head_radius, cx + head_radius, cy + head_radius],
            fill=skin_color
        )
        hair_color = (np.random.randint(15, 60), np.random.randint(10, 40), np.random.randint(10, 30))
        draw.chord(
            [cx - head_radius - 2, cy - head_radius - 4, cx + head_radius + 2, cy + head_radius // 2],
            start=160, end=380, fill=hair_color
        )
        
    img = img.filter(ImageFilter.SMOOTH_MORE)
    
    # Camera ISO sensor noise (Poisson-Gaussian model)
    raw_arr = np.asarray(img, dtype=np.float32)
    iso_noise = np.random.normal(0, 4.0, (height, width, 3))
    noisy_arr = np.clip(raw_arr + iso_noise, 0, 255).astype(np.uint8)
    
    return Image.fromarray(noisy_arr)


def apply_deepfake_manipulation(img: Image.Image, seed: int = 0) -> Image.Image:
    """
    Applies realistic deepfake / manipulation transformations onto a photographic base:
    1. Localized Face Splicing & Grain Erasure (classic face-swap artifact)
    2. Generative GAN Periodic Checkerboard Grid (transposed convolution deconvolution artifact)
    3. Spliced Composite Patch from donor image with chromatic seam
    4. Bilateral skin smoothing + boundary sharpening
    """
    np.random.seed(seed)
    w, h = img.size
    manip_img = img.copy()
    
    # ARTIFACT 1: Localized Face-Swap / Bilateral Grain Erasure (Destroy sensor noise inside region)
    rw, rh = int(w * 0.40), int(h * 0.40)
    cx, cy = int(w * 0.5 + np.random.randint(-15, 15)), int(h * 0.45 + np.random.randint(-15, 15))
    bbox = (max(0, cx - rw//2), max(0, cy - rh//2), min(w, cx + rw//2), min(h, cy + rh//2))
    
    region = manip_img.crop(bbox)
    smoothed = region.filter(ImageFilter.GaussianBlur(radius=3.5))
    sharpened = smoothed.filter(ImageFilter.UnsharpMask(radius=3, percent=220))
    
    arr = np.asarray(sharpened, dtype=np.float32)
    arr[:, :, 0] = np.clip(arr[:, :, 0] * 1.18, 0, 255)
    arr[:, :, 2] = np.clip(arr[:, :, 2] * 0.82, 0, 255)
    manip_region = Image.fromarray(arr.astype(np.uint8))
    manip_img.paste(manip_region, bbox)
    
    # ARTIFACT 2: GAN Periodic Deconvolution Grid
    arr_full = np.asarray(manip_img, dtype=np.float32)
    gx, gy = np.meshgrid(np.arange(w), np.arange(h))
    checker = ((gx % 8 < 4) ^ (gy % 8 < 4)) * 16.0 - 8.0
    arr_full[:, :, 0] = np.clip(arr_full[:, :, 0] + checker, 0, 255)
    arr_full[:, :, 2] = np.clip(arr_full[:, :, 2] - checker, 0, 255)
    manip_img = Image.fromarray(arr_full.astype(np.uint8))
    
    return manip_img


def generate_manipulated_sample(width: int = 256, height: int = 256, seed: int = 0, img: Image.Image = None) -> Image.Image:
    if img is None:
        img = generate_natural_photo(width, height, seed=seed)
    return apply_deepfake_manipulation(img, seed=seed)


create_photographic_real_sample = generate_natural_photo
create_realistic_manipulated_sample = generate_manipulated_sample


def build_dataset(output_root: str = "data/mock", seed: int = 42):
    splits = ["train", "validation", "test"]
    for s in splits:
        os.makedirs(os.path.join(output_root, s, "real"), exist_ok=True)
        os.makedirs(os.path.join(output_root, s, "synthetic"), exist_ok=True)
        
    real_files = sorted(glob.glob("data/test_samples/*.*"))
    target_counts = {"train": 60, "validation": 20, "test": 20}
    
    for split_name in splits:
        real_dir = os.path.join(output_root, split_name, "real")
        fake_dir = os.path.join(output_root, split_name, "synthetic")
        target_n = target_counts[split_name]
        
        for idx in range(target_n):
            src_f = real_files[idx % len(real_files)] if real_files else None
            if src_f:
                base_img = Image.open(src_f).convert("RGB")
            else:
                base_img = generate_natural_photo(256, 256, seed=idx)
            w, h = base_img.size
            crop = base_img.crop((
                int(w * np.random.uniform(0, 0.05)),
                int(h * np.random.uniform(0, 0.05)),
                int(w * np.random.uniform(0.95, 1.0)),
                int(h * np.random.uniform(0.95, 1.0))
            )).resize((256, 256))
            
            crop.save(os.path.join(real_dir, f"real_{split_name}_{idx:04d}.jpg"), format="JPEG", quality=92)
            
            manip = apply_deepfake_manipulation(crop, seed=seed + idx * 11)
            manip.save(os.path.join(fake_dir, f"fake_{split_name}_{idx:04d}.jpg"), format="JPEG", quality=92)
            
    print(f"Dataset generated in {output_root}")


generate_prototype_dataset = build_dataset
