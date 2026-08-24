import os
import zlib
import struct

def make_png(width, height, pixels):
    raw_data = bytearray()
    for y in range(height):
        raw_data.append(0)  # Filter type 0
        for x in range(width):
            r, g, b, a = pixels[y * width + x]
            raw_data.extend([r, g, b, a])

    compressed = zlib.compress(raw_data)

    def chunk(two_type, data):
        return struct.pack('>I', len(data)) + two_type + data + struct.pack('>I', zlib.crc32(two_type + data) & 0xffffffff)

    ihdr = struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0)
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', ihdr) + chunk(b'IDAT', compressed) + chunk(b'IEND', b'')

def build_textures():
    os.makedirs('textures/items', exist_ok=True)
    os.makedirs('textures/ui', exist_ok=True)

    # Colors
    TRANSPARENT = (0, 0, 0, 0)
    WOOD_DARK = (102, 67, 33, 255)
    WOOD_LIGHT = (143, 99, 53, 255)
    IRON_LIGHT = (220, 220, 220, 255)
    IRON_DARK = (160, 160, 160, 255)
    DIAMOND = (44, 224, 212, 255)
    DIAMOND_DARK = (21, 148, 140, 255)
    GOLD = (255, 215, 0, 255)
    BORDER_DARK = (30, 30, 30, 255)
    BG_MODAL = (20, 20, 35, 230)

    def create_grid(w, h, fill=TRANSPARENT):
        return [fill] * (w * h)

    def set_pixel(grid, w, x, y, color):
        if 0 <= x < w and 0 <= y < len(grid) // w:
            grid[y * w + x] = color

    # 1. 16x16 Pickaxe Texture
    pickaxe_pixels = create_grid(16, 16)
    for i in range(2, 10):
        set_pixel(pickaxe_pixels, 16, 15-i, 15-i, WOOD_DARK if i % 2 == 0 else WOOD_LIGHT)
    for x in range(3, 11):
        set_pixel(pickaxe_pixels, 16, x, 2, DIAMOND)
        set_pixel(pickaxe_pixels, 16, x, 3, DIAMOND_DARK)
    set_pixel(pickaxe_pixels, 16, 2, 3, DIAMOND)
    set_pixel(pickaxe_pixels, 16, 2, 4, DIAMOND_DARK)
    set_pixel(pickaxe_pixels, 16, 11, 3, DIAMOND)
    set_pixel(pickaxe_pixels, 16, 11, 4, DIAMOND_DARK)

    with open('textures/items/pickaxe.png', 'wb') as f:
        f.write(make_png(16, 16, pickaxe_pixels))

    # 2. 16x16 Shovel Texture
    shovel_pixels = create_grid(16, 16)
    for i in range(2, 11):
        set_pixel(shovel_pixels, 16, 15-i, 15-i, WOOD_DARK if i % 2 == 0 else WOOD_LIGHT)
    for dx in range(-1, 2):
        for dy in range(-1, 2):
            set_pixel(shovel_pixels, 16, 4+dx, 4+dy, IRON_LIGHT if dy < 0 else IRON_DARK)
    set_pixel(shovel_pixels, 16, 3, 3, IRON_LIGHT)

    with open('textures/items/shovel.png', 'wb') as f:
        f.write(make_png(16, 16, shovel_pixels))

    # 3. 32x32 Tutorial Pickaxe Icon
    pickaxe_32 = create_grid(32, 32)
    for y in range(16):
        for x in range(16):
            p = pickaxe_pixels[y * 16 + x]
            if p[3] > 0:
                set_pixel(pickaxe_32, 32, x * 2, y * 2, p)
                set_pixel(pickaxe_32, 32, x * 2 + 1, y * 2, p)
                set_pixel(pickaxe_32, 32, x * 2, y * 2 + 1, p)
                set_pixel(pickaxe_32, 32, x * 2 + 1, y * 2 + 1, p)
    with open('textures/items/pickaxe_tutorial.png', 'wb') as f:
        f.write(make_png(32, 32, pickaxe_32))

    # 4. 32x32 Tutorial Shovel Icon
    shovel_32 = create_grid(32, 32)
    for y in range(16):
        for x in range(16):
            s = shovel_pixels[y * 16 + x]
            if s[3] > 0:
                set_pixel(shovel_32, 32, x * 2, y * 2, s)
                set_pixel(shovel_32, 32, x * 2 + 1, y * 2, s)
                set_pixel(shovel_32, 32, x * 2, y * 2 + 1, s)
                set_pixel(shovel_32, 32, x * 2 + 1, y * 2 + 1, s)
    with open('textures/items/shovel_tutorial.png', 'wb') as f:
        f.write(make_png(32, 32, shovel_32))

    # 5. 64x64 Pack Icon
    icon_pixels = create_grid(64, 64)
    for y in range(64):
        for x in range(64):
            if x < 2 or x >= 62 or y < 2 or y >= 62:
                set_pixel(icon_pixels, 64, x, y, GOLD)
            elif x < 4 or x >= 60 or y < 4 or y >= 60:
                set_pixel(icon_pixels, 64, x, y, BORDER_DARK)
            else:
                set_pixel(icon_pixels, 64, x, y, BG_MODAL)

    for y in range(16):
        for x in range(16):
            p = pickaxe_pixels[y * 16 + x]
            if p[3] > 0:
                for sy in range(2):
                    for sx in range(2):
                        set_pixel(icon_pixels, 64, 8 + x * 2 + sx, 16 + y * 2 + sy, p)
            s = shovel_pixels[y * 16 + x]
            if s[3] > 0:
                for sy in range(2):
                    for sx in range(2):
                        set_pixel(icon_pixels, 64, 24 + x * 2 + sx, 16 + y * 2 + sy, s)

    with open('pack_icon.png', 'wb') as f:
        f.write(make_png(64, 64, icon_pixels))

    # 6. 128x32 UI Banner
    banner_pixels = create_grid(128, 32)
    for y in range(32):
        for x in range(128):
            if x < 2 or x >= 126 or y < 2 or y >= 30:
                set_pixel(banner_pixels, 128, x, y, GOLD)
            elif x < 4 or x >= 124 or y < 4 or y >= 28:
                set_pixel(banner_pixels, 128, x, y, BORDER_DARK)
            else:
                set_pixel(banner_pixels, 128, x, y, BG_MODAL)

    with open('textures/ui/popup_banner.png', 'wb') as f:
        f.write(make_png(128, 32, banner_pixels))

if __name__ == '__main__':
    build_textures()
    print("Generated all PNG pixel textures successfully.")
