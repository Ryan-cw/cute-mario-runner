export interface VirtualInputState {
  left: boolean;
  right: boolean;
  jump: boolean;
}

export const virtualInput: VirtualInputState = {
  left: false,
  right: false,
  jump: false,
};

export function setVirtualControl(control: keyof VirtualInputState, pressed: boolean): void {
  virtualInput[control] = pressed;
}

export function resetVirtualInput(): void {
  virtualInput.left = false;
  virtualInput.right = false;
  virtualInput.jump = false;
}
