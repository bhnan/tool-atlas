// Browser adapter for the shared lathe scene and kinematics.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createSelectionController} from './selection.js';
import {createLatheModel} from './manual-lathe-core.js';
export function mountModel(options){return createLatheModel({...options,THREE,OrbitControls,createSelectionController})}
