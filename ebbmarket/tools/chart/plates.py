"""Turns finished renders into the files the game ships: python3 tools/chart/plates.py work_dir art_dir [board] [chart]
f32 pictures are linear light from board.cpp; the corner list is what that program prints."""
import sys, json, pathlib, numpy as np, cv2
