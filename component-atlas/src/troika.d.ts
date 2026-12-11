declare module "troika-three-text" {
  export function configureTextBuilder(config: { useWorker?: boolean; [k: string]: unknown }): void;
}
