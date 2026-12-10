import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createSelectionController} from './selection.js';
import {createSurfaceGrinderModel} from './surface-grinder-core.js';
export function mountModel(options){return createSurfaceGrinderModel({...options,THREE,OrbitControls,createSelectionController})}
