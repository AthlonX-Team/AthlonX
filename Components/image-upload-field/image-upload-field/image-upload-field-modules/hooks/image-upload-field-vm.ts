import type { useImageuploadfieldState } from './use-image-upload-field-state';
import type { createImageuploadfieldPart1 } from '../actions/part-1';

// Objeto con estado, acciones y derivados de image-upload-field.
export type ImageuploadfieldVm = ReturnType<typeof useImageuploadfieldState> & ReturnType<typeof createImageuploadfieldPart1>;
