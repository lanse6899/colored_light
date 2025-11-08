"""
彩色光源节点

提供简单的颜色选择功能，点击按钮输出对应颜色的纯色图像
"""

import torch
import numpy as np

from ..core.base_node import BaseImageNode


class ColoredLightNode(BaseImageNode):
    """彩色光源节点 - 输出红绿蓝纯色图像"""
    
    @classmethod
    def INPUT_TYPES(cls):
        return {
            'required': {
                'width': ('INT', {
                    'default': 512,
                    'min': 1,
                    'max': 8192,
                    'step': 1,
                    'display': 'number',
                    'tooltip': '输出图像宽度'
                }),
                'height': ('INT', {
                    'default': 512,
                    'min': 1,
                    'max': 8192,
                    'step': 1,
                    'display': 'number',
                    'tooltip': '输出图像高度'
                }),
                'selected_color': ('STRING', {
                    'default': 'RED',
                    'tooltip': '选中的颜色ID或渐变ID'
                }),
                'mode': ('STRING', {
                    'default': 'solid',
                    'tooltip': '模式：solid（纯色）或gradient（渐变）'
                }),
                'gradient_type': (['linear', 'radial'], {
                    'default': 'linear',
                    'tooltip': '渐变类型：linear（线性）或radial（径向）'
                }),
                'gradient_angle': ('FLOAT', {
                    'default': 0.0,
                    'min': 0.0,
                    'max': 360.0,
                    'step': 1.0,
                    'tooltip': '渐变角度（0-360度）'
                }),
            },
        }
    
    RETURN_TYPES = ('IMAGE',)
    RETURN_NAMES = ('image',)
    FUNCTION = 'generate_color'
    CATEGORY = '🔵BB colored light'
    OUTPUT_NODE = False
    
    def generate_color(self, width=512, height=512, selected_color='RED', mode='solid', **kwargs):
        """生成指定颜色的纯色图像或渐变图像"""
        
        print(f"ColoredLightNode generate_color: selected_color={selected_color}, mode={mode}, kwargs={list(kwargs.keys())}")
        
        try:
            # 如果是渐变模式，生成渐变图像
            if mode == 'gradient':
                gradient_type = kwargs.get('gradient_type', 'linear')
                gradient_angle = kwargs.get('gradient_angle', 0.0)
                return self._generate_gradient(width, height, selected_color, gradient_type, gradient_angle, '')
            
            # 纯色模式
            # 颜色映射（参考Photoshop色板实际分类）
            color_map = {
                # RGB基本色
                'RGB_RED': [255, 0, 0],
                'RGB_YELLOW': [255, 255, 0],
                'RGB_GREEN': [0, 255, 0],
                'RGB_CYAN': [0, 255, 255],
                'RGB_BLUE': [0, 0, 255],
                'RGB_MAGENTA': [255, 0, 255],
                # 灰度（30个灰度值）
                'GRAY_WHITE': [255, 255, 255],
                'GRAY_240': [240, 240, 240],
                'GRAY_225': [225, 225, 225],
                'GRAY_210': [210, 210, 210],
                'GRAY_195': [195, 195, 195],
                'GRAY_180': [180, 180, 180],
                'GRAY_165': [165, 165, 165],
                'GRAY_150': [150, 150, 150],
                'GRAY_135': [135, 135, 135],
                'GRAY_120': [120, 120, 120],
                'GRAY_105': [105, 105, 105],
                'GRAY_90': [90, 90, 90],
                'GRAY_75': [75, 75, 75],
                'GRAY_60': [60, 60, 60],
                'GRAY_45': [45, 45, 45],
                'GRAY_30': [30, 30, 30],
                'GRAY_20': [20, 20, 20],
                'GRAY_10': [10, 10, 10],
                'GRAY_BLACK': [0, 0, 0],
                'GRAY_BLACK_2': [0, 0, 0],
                'GRAY_BLACK_3': [0, 0, 0],
                'GRAY_BLACK_4': [0, 0, 0],
                'GRAY_BLACK_5': [0, 0, 0],
                'GRAY_BLACK_6': [0, 0, 0],
                'GRAY_BLACK_7': [0, 0, 0],
                'GRAY_BLACK_8': [0, 0, 0],
                'GRAY_BLACK_9': [0, 0, 0],
                'GRAY_BLACK_10': [0, 0, 0],
                'GRAY_BLACK_11': [0, 0, 0],
                'GRAY_BLACK_12': [0, 0, 0],
                # 蜡笔
                'CRAYON_ORANGE': [255, 179, 102],
                'CRAYON_PEACH': [255, 204, 153],
                'CRAYON_YELLOW': [255, 255, 153],
                'CRAYON_LIGHT_GREEN': [204, 255, 153],
                'CRAYON_MINT': [153, 255, 204],
                'CRAYON_LIGHT_BLUE': [153, 204, 255],
                'CRAYON_LIGHT_PURPLE': [204, 153, 255],
                'CRAYON_LAVENDER': [230, 204, 255],
                'CRAYON_PINK': [255, 204, 255],
                'CRAYON_CORAL': [255, 153, 153],
                'CRAYON_ROSE': [255, 179, 217],
                'CRAYON_SKY': [179, 230, 255],
                'CRAYON_LILAC': [217, 179, 255],
                # 浅色
                'LIGHT_ORANGE': [255, 153, 51],
                'LIGHT_PEACH': [255, 204, 102],
                'LIGHT_YELLOW': [255, 255, 102],
                'LIGHT_GREEN': [153, 255, 102],
                'LIGHT_EMERALD': [102, 255, 153],
                'LIGHT_TEAL': [102, 255, 204],
                'LIGHT_CYAN': [102, 204, 255],
                'LIGHT_BLUE': [102, 153, 255],
                'LIGHT_VIOLET': [153, 102, 255],
                'LIGHT_PURPLE': [204, 102, 255],
                'LIGHT_MAGENTA': [255, 102, 255],
                'LIGHT_PINK': [255, 153, 204],
                'LIGHT_CORAL': [255, 102, 102],
                # 纯净
                'PURE_RED': [255, 0, 0],
                'PURE_ORANGE': [255, 102, 0],
                'PURE_YELLOW': [255, 255, 0],
                'PURE_LIME': [153, 255, 0],
                'PURE_GREEN': [0, 255, 0],
                'PURE_TEAL': [0, 255, 153],
                'PURE_CYAN': [0, 255, 255],
                'PURE_BLUE': [0, 102, 255],
                'PURE_NAVY': [0, 51, 204],
                'PURE_DARK_PURPLE': [102, 0, 204],
                'PURE_MAGENTA': [255, 0, 255],
                'PURE_PINK': [255, 0, 153],
                'PURE_CRIMSON': [255, 0, 51],
                # 黑色
                'BLACK_RED': [153, 0, 0],
                'BLACK_ORANGE': [204, 102, 0],
                'BLACK_OLIVE': [102, 102, 0],
                'BLACK_GREEN': [0, 102, 0],
                'BLACK_FOREST': [0, 51, 0],
                'BLACK_TEAL': [0, 102, 102],
                'BLACK_BLUE': [0, 51, 102],
                'BLACK_DARK_BLUE': [0, 0, 51],
                'BLACK_NAVY': [0, 0, 102],
                'BLACK_PURPLE': [51, 0, 102],
                'BLACK_MAGENTA': [102, 0, 51],
                'BLACK_CRIMSON': [102, 0, 0],
                # 较暗
                'DARKER_RED': [102, 0, 0],
                'DARKER_BROWN': [102, 51, 0],
                'DARKER_OLIVE': [51, 51, 0],
                'DARKER_GREEN': [0, 51, 0],
                'DARKER_FOREST': [0, 26, 0],
                'DARKER_TEAL': [0, 51, 51],
                'DARKER_BLUE': [0, 26, 51],
                'DARKER_DARK_BLUE': [0, 0, 26],
                'DARKER_NAVY': [0, 0, 51],
                'DARKER_PURPLE': [26, 0, 51],
                'DARKER_MAGENTA': [51, 0, 26],
                'DARKER_CRIMSON': [51, 0, 0],
                # 淡色
                'TONE_BEIGE': [245, 245, 220],
                'TONE_LIGHT_BROWN': [210, 180, 140],
                'TONE_MEDIUM_BROWN': [160, 82, 45],
                'TONE_DARK_BROWN': [101, 67, 33],
                'TONE_DARKER_BROWN': [61, 40, 23],
                'TONE_TAN': [210, 180, 140],
                'TONE_MEDIUM_TAN': [205, 133, 63],
                'TONE_DARK_TAN': [139, 105, 20],
                'TONE_REDDISH_BROWN': [139, 69, 19],
                # 兼容旧的颜色ID
                'RED': [255, 0, 0],
                'GREEN': [0, 255, 0],
                'BLUE': [0, 0, 255],
                'YELLOW': [255, 255, 0],
                'CYAN': [0, 255, 255],
                'MAGENTA': [255, 0, 255],
                'R': [255, 0, 0],
                'G': [0, 255, 0],
                'B': [0, 0, 255],
            }
            
            # 获取选中的颜色，默认为红色
            color = color_map.get(selected_color.upper(), color_map.get('PURE_RED', [255, 0, 0]))
            
            # 创建纯色图像数组
            color_array = np.full((height, width, 3), color, dtype=np.uint8)
            
            # 转换为tensor
            color_tensor = torch.from_numpy(color_array.astype(np.float32) / 255.0)
            
            # 添加批次维度
            if len(color_tensor.shape) == 3:
                color_tensor = color_tensor.unsqueeze(0)
            
            return (color_tensor,)
            
        except Exception as e:
            print(f"ColoredLightNode error: {e}")
            import traceback
            traceback.print_exc()
            # 错误时返回红色默认图像
            default_array = np.full((height, width, 3), [255, 0, 0], dtype=np.uint8)
            default_tensor = torch.from_numpy(default_array.astype(np.float32) / 255.0)
            if len(default_tensor.shape) == 3:
                default_tensor = default_tensor.unsqueeze(0)
            return (default_tensor,)
    
    def _hex_to_rgb(self, hex_color):
        """将十六进制颜色转换为RGB"""
        hex_color = hex_color.lstrip('#')
        if len(hex_color) == 6:
            return [int(hex_color[i:i+2], 16) for i in (0, 2, 4)]
        return [0, 0, 0]
    
    def _parse_css_gradient(self, css_gradient):
        """解析CSS渐变字符串，返回渐变配置"""
        import re
        
        # 检测渐变类型
        is_radial = 'radial-gradient' in css_gradient
        is_diagonal = '45deg' in css_gradient or '135deg' in css_gradient
        
        # 提取角度
        angle = 0
        if '45deg' in css_gradient:
            angle = 45
        elif '135deg' in css_gradient:
            angle = 135
        
        # 提取颜色
        color_pattern = r'#([0-9a-fA-F]{6})'
        colors = re.findall(color_pattern, css_gradient)
        
        if not colors:
            return None
        
        # 转换为RGB
        rgb_colors = [self._hex_to_rgb('#' + c) for c in colors]
        
        # 创建停止点（均匀分布）
        stops = []
        num_colors = len(rgb_colors)
        if num_colors == 0:
            return None
        elif num_colors == 1:
            # 如果只有一个颜色，创建两个相同的停止点
            stops.append({'pos': 0.0, 'color': rgb_colors[0]})
            stops.append({'pos': 1.0, 'color': rgb_colors[0]})
        else:
            for i, color in enumerate(rgb_colors):
                pos = i / (num_colors - 1)
                stops.append({'pos': pos, 'color': color})
        
        if is_radial:
            return {
                'type': 'radial',
                'center': [0.5, 0.5],
                'stops': stops
            }
        else:
            return {
                'type': 'linear',
                'angle': angle,
                'stops': stops
            }
    
    def _generate_gradient(self, width, height, gradient_id, gradient_type='linear', gradient_angle=0.0, gradient_stops=''):
        """生成渐变图像"""
        try:
            print(f"ColoredLightNode _generate_gradient: gradient_id={gradient_id}, gradient_type={gradient_type}")
            gradient = None  # 初始化gradient变量
            
            # 使用预设渐变
            if not gradient:
                # 渐变预设（参考Photoshop渐变预设）
                # 使用CSS渐变字符串映射，动态解析
                css_gradient_map = {
                    # 绿色系列
                    'GRAD_GREEN_1': 'linear-gradient(to right, #00ff00, #00ffff)',
                    'GRAD_GREEN_2': 'linear-gradient(to right, #00ff00, #66ff99)',
                    'GRAD_GREEN_3': 'linear-gradient(to right, #00ff00, #99ffcc)',
                    'GRAD_GREEN_4': 'linear-gradient(to right, #00ff00, #ccffff)',
                    'GRAD_GREEN_5': 'linear-gradient(to right, #00ff00, #ffffff)',
                    'GRAD_GREEN_6': 'linear-gradient(to right, #00ff00, #66ff66)',
                    'GRAD_GREEN_7': 'linear-gradient(to right, #00ff00, #33ff99)',
                    'GRAD_GREEN_8': 'linear-gradient(to right, #00ff00, #00ffcc)',
                    'GRAD_GREEN_9': 'linear-gradient(to right, #00ff00, #00ccff)',
                    'GRAD_GREEN_10': 'linear-gradient(to right, #00ff00, #0099ff)',
                    'GRAD_GREEN_11': 'linear-gradient(to right, #00ff00, #0066ff)',
                    'GRAD_GREEN_12': 'linear-gradient(to right, #00ff00, #0033ff)',
                    'GRAD_GREEN_13': 'linear-gradient(to right, #66ff00, #00ffff)',
                    'GRAD_GREEN_14': 'linear-gradient(to right, #99ff00, #00ffff)',
                    'GRAD_GREEN_15': 'linear-gradient(to right, #ccff00, #00ffff)',
                    'GRAD_GREEN_16': 'linear-gradient(to right, #ffff00, #00ffff)',
                    'GRAD_GREEN_17': 'linear-gradient(to right, #00ff66, #00ffff)',
                    'GRAD_GREEN_18': 'linear-gradient(to right, #00ff99, #00ffff)',
                    'GRAD_GREEN_19': 'linear-gradient(to right, #00ffcc, #00ffff)',
                    'GRAD_GREEN_20': 'linear-gradient(to right, #00ccff, #00ffff)',
                    'GRAD_GREEN_21': 'linear-gradient(to right, #0099ff, #00ffff)',
                    'GRAD_GREEN_22': 'linear-gradient(to right, #0066ff, #00ffff)',
                    'GRAD_GREEN_23': 'linear-gradient(to right, #0033ff, #00ffff)',
                    'GRAD_GREEN_24': 'linear-gradient(to right, #0000ff, #00ffff)',
                    # 灰色系列
                    'GRAD_GRAY_1': 'linear-gradient(to right, #000000, #ffffff)',
                    'GRAD_GRAY_2': 'linear-gradient(to right, #ffffff, #000000)',
                    'GRAD_GRAY_3': 'linear-gradient(to right, #000000, #808080)',
                    'GRAD_GRAY_4': 'linear-gradient(to right, #808080, #ffffff)',
                    'GRAD_GRAY_5': 'linear-gradient(to right, #333333, #cccccc)',
                    'GRAD_GRAY_6': 'linear-gradient(to right, #666666, #ffffff)',
                    'GRAD_GRAY_7': 'linear-gradient(to right, #000000, #666666)',
                    'GRAD_GRAY_8': 'linear-gradient(to right, #999999, #ffffff)',
                    'GRAD_GRAY_9': 'linear-gradient(45deg, #000000, #ffffff)',
                    'GRAD_GRAY_10': 'linear-gradient(45deg, #ffffff, #000000)',
                    'GRAD_GRAY_11': 'radial-gradient(circle, #000000, #ffffff)',
                    'GRAD_GRAY_12': 'radial-gradient(circle, #ffffff, #000000)',
                    # 云彩系列
                    'GRAD_CLOUD_1': 'linear-gradient(to right, #ffffff, #e6f2ff)',
                    'GRAD_CLOUD_2': 'linear-gradient(to right, #ffffff, #cce6ff)',
                    'GRAD_CLOUD_3': 'linear-gradient(to right, #ffffff, #b3d9ff)',
                    'GRAD_CLOUD_4': 'linear-gradient(to right, #f0f8ff, #d6e9ff)',
                    'GRAD_CLOUD_5': 'linear-gradient(to right, #e6f3ff, #cce6ff)',
                    'GRAD_CLOUD_6': 'linear-gradient(to right, #f5f5f5, #e0e0e0)',
                    'GRAD_CLOUD_7': 'linear-gradient(to right, #ffffff, #f0f0f0)',
                    'GRAD_CLOUD_8': 'linear-gradient(to right, #fafafa, #e8e8e8)',
                    'GRAD_CLOUD_9': 'radial-gradient(circle, #ffffff, #e6f2ff)',
                    'GRAD_CLOUD_10': 'radial-gradient(circle, #ffffff, #cce6ff)',
                    # 彩虹色系列（简化版，只保留主要颜色）
                    'GRAD_RAINBOW_1': 'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #8000ff, #ff0000)',
                    'GRAD_RAINBOW_2': 'linear-gradient(to right, #ff0080, #ff00ff, #8000ff, #0000ff, #00ffff, #00ff00, #ffff00, #ff0000)',
                    'GRAD_RAINBOW_3': 'linear-gradient(to right, #ff0000, #ff8000, #ffff00, #80ff00, #00ff00, #00ff80, #00ffff, #0080ff, #0000ff, #8000ff, #ff00ff, #ff0080)',
                    'GRAD_RAINBOW_4': 'linear-gradient(to right, #ff0066, #ff00cc, #cc00ff, #6600ff, #0000ff, #0066ff, #00ccff, #00ffcc, #00ff66, #66ff00, #ccff00, #ffcc00, #ff6600)',
                    'GRAD_RAINBOW_5': 'linear-gradient(45deg, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #8000ff)',
                    'GRAD_RAINBOW_6': 'linear-gradient(45deg, #ff0080, #ff00ff, #8000ff, #0000ff, #00ffff, #00ff00)',
                    'GRAD_RAINBOW_7': 'radial-gradient(circle, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #8000ff)',
                    'GRAD_RAINBOW_8': 'radial-gradient(circle, #ff0080, #ff00ff, #8000ff, #0000ff, #00ffff)',
                    'GRAD_RAINBOW_9': 'linear-gradient(to right, #ff99cc, #ff99ff, #cc99ff, #9999ff, #99ccff, #99ffff, #99ffcc, #99ff99, #ccff99, #ffff99, #ffcc99, #ff9999)',
                    'GRAD_RAINBOW_10': 'linear-gradient(to right, #ffb3d9, #ffb3ff, #d9b3ff, #b3b3ff, #b3d9ff, #b3ffff, #b3ffd9, #b3ffb3, #d9ffb3, #ffffb3, #ffd9b3, #ffb3b3)',
                    'GRAD_RAINBOW_11': 'linear-gradient(to right, #ff66cc, #ff66ff, #cc66ff, #6666ff, #66ccff, #66ffff, #66ffcc, #66ff66, #ccff66, #ffff66, #ffcc66, #ff6666)',
                    'GRAD_RAINBOW_12': 'linear-gradient(to right, #ff33cc, #ff33ff, #cc33ff, #6633ff, #33ccff, #33ffff, #33ffcc, #33ff33, #ccff33, #ffff33, #ffcc33, #ff3333)',
                    'GRAD_RAINBOW_13': 'linear-gradient(to right, #ff0099, #ff00ff, #cc00ff, #9900ff, #00ccff, #00ffff, #00ff99, #00ff00, #ccff00, #ffff00, #ffcc00, #ff9900)',
                    'GRAD_RAINBOW_14': 'linear-gradient(to right, #ff0066, #ff00ff, #cc00ff, #6600ff, #0066ff, #00ffff, #00ff66, #00ff00, #ccff00, #ffff00, #ffcc00, #ff6600)',
                    'GRAD_RAINBOW_15': 'linear-gradient(to right, #ff0033, #ff00ff, #cc00ff, #3300ff, #0033ff, #00ffff, #00ff33, #00ff00, #ccff00, #ffff00, #ffcc00, #ff3300)',
                    'GRAD_RAINBOW_16': 'linear-gradient(to right, #ff0000, #ff00ff, #cc00ff, #0000ff, #0000ff, #00ffff, #00ff00, #00ff00, #ccff00, #ffff00, #ffcc00, #ff0000)',
                    'GRAD_RAINBOW_17': 'linear-gradient(135deg, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #8000ff)',
                    'GRAD_RAINBOW_18': 'linear-gradient(135deg, #ff0080, #ff00ff, #8000ff, #0000ff, #00ffff, #00ff00)',
                    'GRAD_RAINBOW_19': 'radial-gradient(circle, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #8000ff, #ff0000)',
                    'GRAD_RAINBOW_20': 'radial-gradient(circle, #ff0080, #ff00ff, #8000ff, #0000ff, #00ffff, #00ff00, #ffff00)',
                    'GRAD_RAINBOW_21': 'linear-gradient(to right, #ffcccc, #ffccff, #ccccff, #ccccff, #ccffff, #ccffcc, #ccffcc, #ffffcc, #ffcccc)',
                    'GRAD_RAINBOW_22': 'linear-gradient(to right, #ffe6f2, #ffe6ff, #e6e6ff, #e6f2ff, #e6ffff, #e6ffe6, #f2ffe6, #ffffe6, #ffe6e6)',
                    'GRAD_RAINBOW_23': 'linear-gradient(to right, #ffb3d9, #ffb3ff, #b3b3ff, #b3d9ff, #b3ffff, #b3ffd9, #d9ffb3, #ffffb3, #ffd9b3, #ffb3b3)',
                    'GRAD_RAINBOW_24': 'linear-gradient(to right, #ff99cc, #ff99ff, #9999ff, #99ccff, #99ffff, #99ffcc, #ccff99, #ffff99, #ffcc99, #ff9999)',
                    # 粉彩系列
                    'GRAD_PASTEL_1': 'linear-gradient(to right, #ffcccc, #ffccff)',
                    'GRAD_PASTEL_2': 'linear-gradient(to right, #ffccff, #ccccff)',
                    'GRAD_PASTEL_3': 'linear-gradient(to right, #ccccff, #ccffff)',
                    'GRAD_PASTEL_4': 'linear-gradient(to right, #ccffff, #ccffcc)',
                    'GRAD_PASTEL_5': 'linear-gradient(to right, #ffcccc, #ffccff, #ccccff)',
                    'GRAD_PASTEL_6': 'linear-gradient(to right, #ffccff, #ccccff, #ccffff)',
                    'GRAD_PASTEL_7': 'linear-gradient(to right, #ffe6f2, #ffe6ff, #e6e6ff)',
                    'GRAD_PASTEL_8': 'linear-gradient(to right, #ffb3d9, #ffb3ff, #b3b3ff)',
                    'GRAD_PASTEL_9': 'radial-gradient(circle, #ffcccc, #ffccff)',
                    'GRAD_PASTEL_10': 'radial-gradient(circle, #ffccff, #ccccff)',
                    # 蓝色系列
                    'GRAD_BLUE_1': 'linear-gradient(to right, #0000ff, #00ffff)',
                    'GRAD_BLUE_2': 'linear-gradient(to right, #0000ff, #66ccff)',
                    'GRAD_BLUE_3': 'linear-gradient(to right, #0000ff, #99ccff)',
                    'GRAD_BLUE_4': 'linear-gradient(to right, #0000ff, #ccccff)',
                    'GRAD_BLUE_5': 'linear-gradient(to right, #0000ff, #ffffff)',
                    'GRAD_BLUE_6': 'linear-gradient(to right, #0066ff, #00ffff)',
                    'GRAD_BLUE_7': 'linear-gradient(to right, #0099ff, #00ffff)',
                    'GRAD_BLUE_8': 'linear-gradient(to right, #00ccff, #00ffff)',
                    'GRAD_BLUE_9': 'linear-gradient(to right, #3333ff, #00ffff)',
                    'GRAD_BLUE_10': 'linear-gradient(to right, #6666ff, #00ffff)',
                    # 紫色系列
                    'GRAD_PURPLE_1': 'linear-gradient(to right, #8000ff, #ff00ff)',
                    'GRAD_PURPLE_2': 'linear-gradient(to right, #8000ff, #ff80ff)',
                    'GRAD_PURPLE_3': 'linear-gradient(to right, #8000ff, #ffccff)',
                    'GRAD_PURPLE_4': 'linear-gradient(to right, #8000ff, #ffffff)',
                    'GRAD_PURPLE_5': 'linear-gradient(to right, #9900ff, #ff00ff)',
                    'GRAD_PURPLE_6': 'linear-gradient(to right, #aa00ff, #ff00ff)',
                    'GRAD_PURPLE_7': 'linear-gradient(to right, #bb00ff, #ff00ff)',
                    'GRAD_PURPLE_8': 'linear-gradient(to right, #cc00ff, #ff00ff)',
                    'GRAD_PURPLE_9': 'linear-gradient(to right, #6600ff, #ff00ff)',
                    'GRAD_PURPLE_10': 'linear-gradient(to right, #3300ff, #ff00ff)',
                    # 粉色系列
                    'GRAD_PINK_1': 'linear-gradient(to right, #ff00ff, #ffffff)',
                    'GRAD_PINK_2': 'linear-gradient(to right, #ff00ff, #ffccff)',
                    'GRAD_PINK_3': 'linear-gradient(to right, #ff00ff, #ff99ff)',
                    'GRAD_PINK_4': 'linear-gradient(to right, #ff00ff, #ff66ff)',
                    'GRAD_PINK_5': 'linear-gradient(to right, #ff0080, #ff00ff)',
                    'GRAD_PINK_6': 'linear-gradient(to right, #ff0099, #ff00ff)',
                    'GRAD_PINK_7': 'linear-gradient(to right, #ff00aa, #ff00ff)',
                    'GRAD_PINK_8': 'linear-gradient(to right, #ff00bb, #ff00ff)',
                    'GRAD_PINK_9': 'linear-gradient(to right, #ff00cc, #ff00ff)',
                    'GRAD_PINK_10': 'linear-gradient(to right, #ff00dd, #ff00ff)',
                    # 红色系列
                    'GRAD_RED_1': 'linear-gradient(to right, #ff0000, #ff8000)',
                    'GRAD_RED_2': 'linear-gradient(to right, #ff0000, #ff0080)',
                    'GRAD_RED_3': 'linear-gradient(to right, #ff0000, #ff00ff)',
                    'GRAD_RED_4': 'linear-gradient(to right, #ff0000, #ff6600)',
                    'GRAD_RED_5': 'linear-gradient(to right, #ff0000, #ff3300)',
                    'GRAD_RED_6': 'linear-gradient(to right, #cc0000, #ff0000)',
                    'GRAD_RED_7': 'linear-gradient(to right, #990000, #ff0000)',
                    # 橙色系列
                    'GRAD_ORANGE_1': 'linear-gradient(to right, #ff8000, #ffff00)',
                    'GRAD_ORANGE_2': 'linear-gradient(to right, #ff8000, #ffcc00)',
                    'GRAD_ORANGE_3': 'linear-gradient(to right, #ff8000, #ff9900)',
                    'GRAD_ORANGE_4': 'linear-gradient(to right, #ff8000, #ff6600)',
                    'GRAD_ORANGE_5': 'linear-gradient(to right, #ff8000, #ff3300)',
                    'GRAD_ORANGE_6': 'linear-gradient(to right, #ff8000, #ff0000)',
                    'GRAD_ORANGE_7': 'linear-gradient(to right, #ff8000, #ff0080)',
                    'GRAD_ORANGE_8': 'linear-gradient(to right, #ff8000, #ff00ff)',
                    'GRAD_ORANGE_9': 'linear-gradient(to right, #ff9900, #ffff00)',
                    'GRAD_ORANGE_10': 'linear-gradient(to right, #ffaa00, #ffff00)',
                    # 中性色系列
                    'GRAD_NEUTRAL_1': 'linear-gradient(to right, #f5f5dc, #d2b48c)',
                    'GRAD_NEUTRAL_2': 'linear-gradient(to right, #d2b48c, #a0522d)',
                    'GRAD_NEUTRAL_3': 'linear-gradient(to right, #a0522d, #654321)',
                    'GRAD_NEUTRAL_4': 'linear-gradient(to right, #654321, #3d2817)',
                    # 兼容旧的渐变ID
                    'GRAD_BLACK_WHITE': 'linear-gradient(to right, #000000, #ffffff)',
                    'GRAD_WHITE_BLACK': 'linear-gradient(to right, #ffffff, #000000)',
                    'GRAD_RED_YELLOW': 'linear-gradient(to right, #ff0000, #ffff00)',
                    'GRAD_YELLOW_GREEN': 'linear-gradient(to right, #ffff00, #00ff00)',
                    'GRAD_GREEN_CYAN': 'linear-gradient(to right, #00ff00, #00ffff)',
                    'GRAD_CYAN_BLUE': 'linear-gradient(to right, #00ffff, #0000ff)',
                    'GRAD_BLUE_PURPLE': 'linear-gradient(to right, #0000ff, #8000ff)',
                    'GRAD_PURPLE_RED': 'linear-gradient(to right, #8000ff, #ff0000)',
                    'GRAD_RAINBOW': 'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #8000ff, #ff0000)',
                    'GRAD_WARM': 'linear-gradient(to right, #ff0000, #ff8000, #ffff00)',
                    'GRAD_COOL': 'linear-gradient(to right, #0000ff, #00ffff, #00ff00)',
                    'GRAD_RADIAL_BLACK_WHITE': 'radial-gradient(circle, #000000, #ffffff)',
                    'GRAD_RADIAL_WHITE_BLACK': 'radial-gradient(circle, #ffffff, #000000)',
                    'GRAD_RADIAL_RED_YELLOW': 'radial-gradient(circle, #ff0000, #ffff00)',
                    'GRAD_RADIAL_BLUE_CYAN': 'radial-gradient(circle, #0000ff, #00ffff)',
                    'GRAD_DIAGONAL_BLACK_WHITE': 'linear-gradient(45deg, #000000, #ffffff)',
                    'GRAD_DIAGONAL_RED_BLUE': 'linear-gradient(45deg, #ff0000, #0000ff)',
            }
            
            # 尝试从CSS渐变映射中获取
            css_gradient = css_gradient_map.get(gradient_id.upper())
            if css_gradient:
                gradient = self._parse_css_gradient(css_gradient)
                if not gradient:
                    # 解析失败，使用默认渐变
                    gradient = {
                        'type': 'linear',
                        'angle': 0,
                        'stops': [
                            {'pos': 0.0, 'color': [0, 0, 0]},
                            {'pos': 1.0, 'color': [255, 255, 255]}
                        ]
                    }
            
            # 如果CSS渐变映射中没有找到，使用旧的渐变预设（保留兼容性）
            if not gradient:
                # 旧的渐变预设（保留兼容性，作为fallback）
                gradient_presets = {
                # 基础渐变
                'GRAD_BLACK_WHITE': {
                    'type': 'linear',
                    'angle': 0,
                    'stops': [
                        {'pos': 0.0, 'color': [0, 0, 0]},
                        {'pos': 1.0, 'color': [255, 255, 255]}
                    ]
                },
                'GRAD_WHITE_BLACK': {
                    'type': 'linear',
                    'angle': 0,
                    'stops': [
                        {'pos': 0.0, 'color': [255, 255, 255]},
                        {'pos': 1.0, 'color': [0, 0, 0]}
                    ]
                },
                # 彩色渐变
                'GRAD_RED_YELLOW': {
                    'type': 'linear',
                    'angle': 0,
                    'stops': [
                        {'pos': 0.0, 'color': [255, 0, 0]},
                        {'pos': 1.0, 'color': [255, 255, 0]}
                    ]
                },
                'GRAD_YELLOW_GREEN': {
                    'type': 'linear',
                    'angle': 0,
                    'stops': [
                        {'pos': 0.0, 'color': [255, 255, 0]},
                        {'pos': 1.0, 'color': [0, 255, 0]}
                    ]
                },
                'GRAD_GREEN_CYAN': {
                    'type': 'linear',
                    'angle': 0,
                    'stops': [
                        {'pos': 0.0, 'color': [0, 255, 0]},
                        {'pos': 1.0, 'color': [0, 255, 255]}
                    ]
                },
                'GRAD_CYAN_BLUE': {
                    'type': 'linear',
                    'angle': 0,
                    'stops': [
                        {'pos': 0.0, 'color': [0, 255, 255]},
                        {'pos': 1.0, 'color': [0, 0, 255]}
                    ]
                },
                'GRAD_BLUE_PURPLE': {
                    'type': 'linear',
                    'angle': 0,
                    'stops': [
                        {'pos': 0.0, 'color': [0, 0, 255]},
                        {'pos': 1.0, 'color': [128, 0, 255]}
                    ]
                },
                'GRAD_PURPLE_RED': {
                    'type': 'linear',
                    'angle': 0,
                    'stops': [
                        {'pos': 0.0, 'color': [128, 0, 255]},
                        {'pos': 1.0, 'color': [255, 0, 0]}
                    ]
                },
                # 彩虹渐变
                'GRAD_RAINBOW': {
                    'type': 'linear',
                    'angle': 0,
                    'stops': [
                        {'pos': 0.0, 'color': [255, 0, 0]},
                        {'pos': 0.17, 'color': [255, 255, 0]},
                        {'pos': 0.33, 'color': [0, 255, 0]},
                        {'pos': 0.5, 'color': [0, 255, 255]},
                        {'pos': 0.67, 'color': [0, 0, 255]},
                        {'pos': 0.83, 'color': [128, 0, 255]},
                        {'pos': 1.0, 'color': [255, 0, 0]}
                    ]
                },
                # 暖色渐变
                'GRAD_WARM': {
                    'type': 'linear',
                    'angle': 0,
                    'stops': [
                        {'pos': 0.0, 'color': [255, 0, 0]},
                        {'pos': 0.5, 'color': [255, 128, 0]},
                        {'pos': 1.0, 'color': [255, 255, 0]}
                    ]
                },
                # 冷色渐变
                'GRAD_COOL': {
                    'type': 'linear',
                    'angle': 0,
                    'stops': [
                        {'pos': 0.0, 'color': [0, 0, 255]},
                        {'pos': 0.5, 'color': [0, 255, 255]},
                        {'pos': 1.0, 'color': [0, 255, 0]}
                    ]
                },
                # 径向渐变
                'GRAD_RADIAL_BLACK_WHITE': {
                    'type': 'radial',
                    'center': [0.5, 0.5],
                    'stops': [
                        {'pos': 0.0, 'color': [0, 0, 0]},
                        {'pos': 1.0, 'color': [255, 255, 255]}
                    ]
                },
                'GRAD_RADIAL_WHITE_BLACK': {
                    'type': 'radial',
                    'center': [0.5, 0.5],
                    'stops': [
                        {'pos': 0.0, 'color': [255, 255, 255]},
                        {'pos': 1.0, 'color': [0, 0, 0]}
                    ]
                },
                'GRAD_RADIAL_RED_YELLOW': {
                    'type': 'radial',
                    'center': [0.5, 0.5],
                    'stops': [
                        {'pos': 0.0, 'color': [255, 0, 0]},
                        {'pos': 1.0, 'color': [255, 255, 0]}
                    ]
                },
                'GRAD_RADIAL_BLUE_CYAN': {
                    'type': 'radial',
                    'center': [0.5, 0.5],
                    'stops': [
                        {'pos': 0.0, 'color': [0, 0, 255]},
                        {'pos': 1.0, 'color': [0, 255, 255]}
                    ]
                },
                # 对角渐变
                'GRAD_DIAGONAL_BLACK_WHITE': {
                    'type': 'linear',
                    'angle': 45,
                    'stops': [
                        {'pos': 0.0, 'color': [0, 0, 0]},
                        {'pos': 1.0, 'color': [255, 255, 255]}
                    ]
                },
                'GRAD_DIAGONAL_RED_BLUE': {
                    'type': 'linear',
                    'angle': 45,
                    'stops': [
                        {'pos': 0.0, 'color': [255, 0, 0]},
                        {'pos': 1.0, 'color': [0, 0, 255]}
                    ]
                }
                }
                # 获取渐变预设
                gradient = gradient_presets.get(gradient_id.upper(), gradient_presets.get('GRAD_BLACK_WHITE', {
                    'type': 'linear',
                    'angle': 0,
                    'stops': [
                        {'pos': 0.0, 'color': [0, 0, 0]},
                        {'pos': 1.0, 'color': [255, 255, 255]}
                    ]
                }))
            
            # 如果还是没有找到，使用默认渐变
            if not gradient:
                gradient = {
                    'type': 'linear',
                    'angle': 0,
                    'stops': [
                        {'pos': 0.0, 'color': [0, 0, 0]},
                        {'pos': 1.0, 'color': [255, 255, 255]}
                    ]
                }
            
            # 如果提供了gradient_type和gradient_angle参数，且不是自定义渐变，则覆盖预设渐变的类型和角度
            if gradient_stops == '' or not gradient_stops.strip():
                if gradient_type in ['linear', 'radial']:
                    gradient['type'] = gradient_type
                if gradient_type == 'linear' and gradient_angle is not None:
                    gradient['angle'] = float(gradient_angle)
            
            # 创建图像数组
            image_array = np.zeros((height, width, 3), dtype=np.uint8)
            
            if gradient['type'] == 'linear':
                # 线性渐变
                angle = gradient.get('angle', 0)
                stops = gradient['stops']
                
                # 将角度转换为弧度
                angle_rad = np.deg2rad(angle)
                cos_a = np.cos(angle_rad)
                sin_a = np.sin(angle_rad)
                
                # 创建坐标网格
                y, x = np.ogrid[:height, :width]
                # 归一化坐标到[-1, 1]
                x_norm = (x - width / 2) / (width / 2)
                y_norm = (y - height / 2) / (height / 2)
                
                # 计算渐变方向上的距离
                # 旋转坐标系统
                u = x_norm * cos_a + y_norm * sin_a
                # 归一化到[0, 1]
                u = (u + 1) / 2
                u = np.clip(u, 0, 1)
                
                # 向量化插值颜色
                for k in range(len(stops) - 1):
                    stop1 = stops[k]
                    stop2 = stops[k+1]
                    mask = (u >= stop1['pos']) & (u <= stop2['pos'])
                    if np.any(mask):
                        t = (u[mask] - stop1['pos']) / (stop2['pos'] - stop1['pos'])
                        t = np.clip(t, 0, 1)
                        for c in range(3):
                            image_array[mask, c] = (
                                stop1['color'][c] * (1 - t) + stop2['color'][c] * t
                            ).astype(np.uint8)
                
                # 处理超出范围的部分
                mask_below = u < stops[0]['pos']
                if np.any(mask_below):
                    image_array[mask_below] = stops[0]['color']
                
                mask_above = u > stops[-1]['pos']
                if np.any(mask_above):
                    image_array[mask_above] = stops[-1]['color']
            
            elif gradient['type'] == 'radial':
                # 径向渐变
                center = gradient.get('center', [0.5, 0.5])
                stops = gradient['stops']
                
                # 创建坐标网格
                y, x = np.ogrid[:height, :width]
                # 归一化坐标
                x_norm = x / width
                y_norm = y / height
                
                # 计算到中心的距离
                dx = x_norm - center[0]
                dy = y_norm - center[1]
                distance = np.sqrt(dx**2 + dy**2)
                
                # 归一化距离：计算从中心到图像角落的最大距离
                # 考虑图像宽高比，计算到四个角落的距离
                corners = [
                    (0, 0),
                    (1, 0),
                    (0, 1),
                    (1, 1)
                ]
                max_dist = 0
                for corner_x, corner_y in corners:
                    corner_dist = np.sqrt((corner_x - center[0])**2 + (corner_y - center[1])**2)
                    if corner_dist > max_dist:
                        max_dist = corner_dist
                
                # 如果max_dist为0（中心在角落），使用默认值
                if max_dist == 0:
                    max_dist = 1.0
                
                distance = distance / max_dist
                distance = np.clip(distance, 0, 1)
                
                # 向量化插值颜色
                for k in range(len(stops) - 1):
                    stop1 = stops[k]
                    stop2 = stops[k+1]
                    mask = (distance >= stop1['pos']) & (distance <= stop2['pos'])
                    if np.any(mask):
                        t = (distance[mask] - stop1['pos']) / (stop2['pos'] - stop1['pos'])
                        t = np.clip(t, 0, 1)
                        for c in range(3):
                            image_array[mask, c] = (
                                stop1['color'][c] * (1 - t) + stop2['color'][c] * t
                            ).astype(np.uint8)
                
                # 处理超出范围的部分
                mask_below = distance < stops[0]['pos']
                if np.any(mask_below):
                    image_array[mask_below] = stops[0]['color']
                
                mask_above = distance > stops[-1]['pos']
                if np.any(mask_above):
                    image_array[mask_above] = stops[-1]['color']
            
            # 转换为tensor
            gradient_tensor = torch.from_numpy(image_array.astype(np.float32) / 255.0)
            
            # 添加批次维度
            if len(gradient_tensor.shape) == 3:
                gradient_tensor = gradient_tensor.unsqueeze(0)
            
            # 调试信息：检查生成的图像
            if gradient:
                print(f"ColoredLightNode: Generated gradient type={gradient['type']}, stops={len(gradient['stops'])}, image min={image_array.min()}, max={image_array.max()}")
            else:
                print(f"ColoredLightNode: WARNING - No gradient was set, using fallback")
            
            return (gradient_tensor,)
            
        except Exception as e:
            print(f"ColoredLightNode gradient error: {e}")
            import traceback
            traceback.print_exc()
            # 错误时返回默认渐变
            default_array = np.zeros((height, width, 3), dtype=np.uint8)
            default_tensor = torch.from_numpy(default_array.astype(np.float32) / 255.0)
            if len(default_tensor.shape) == 3:
                default_tensor = default_tensor.unsqueeze(0)
            return (default_tensor,)

