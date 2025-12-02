import type { VoidComponent } from "solid-js";
import { controls, internal } from "../scripts/stores";
import { Folder } from "./folder";
import { RangeInput } from "./inputs/range-input";
import { TextInput } from "./inputs/text-input";
import { CheckboxInput } from "./inputs/checkbox-input";

/** Component for the sketch controls */
const Sketch: VoidComponent = () => (
	<Folder title="Dot text / image / video" open={true}>
		<CheckboxInput
			name="use-image"
			label="use image (uploaded)"
			value={controls.useImage}
			onChange={(value) => {
				controls.useImage = value;
			}}
		/>

			<CheckboxInput
			name="use-video"
			label="use video (uploaded)"
			value={controls.useVideo}
			onChange={(value) => {
				controls.useVideo = value;
			}}
		/>

		{/* Upload-billede */}
		<label class="shadow-menu clickable relative mt-1 cursor-pointer">
			<span>Upload image</span>
			<input
				type="file"
				accept="image/*"
				class="absolute inset-0 opacity-0 cursor-pointer"
				onChange={(event) => {
					const file = event.currentTarget.files?.[0];
					if (!file) return;

					const url = URL.createObjectURL(file);
					const p5 = internal.p5;

					if (!p5) {
						console.warn("p5 is not ready yet");
						return;
					}

					p5.loadImage(
						url,
						(img) => {
							internal.sourceImage = img;
							URL.revokeObjectURL(url);
						},
						(err) => {
							console.error("Error loading image", err);
							URL.revokeObjectURL(url);
						},
					);
				}}
			/>
		</label>

			{/* Upload video */}
	<label class="shadow-menu clickable relative mt-1 cursor-pointer">
  <span>Upload video</span>
  <input
    type="file"
    accept="video/*"
    class="absolute inset-0 opacity-0 cursor-pointer"
    onChange={(event) => {
      const file = event.currentTarget.files?.[0];
      if (!file) return;

      const url = URL.createObjectURL(file);
      const p5 = internal.p5;

      if (!p5) {
        console.warn("p5 is not ready yet");
        return;
      }

      // Fjern tidligere video hvis der var en
      if (internal.sourceVideo) {
        internal.sourceVideo.remove();
        internal.sourceVideo = undefined;
        internal.videoDuration = 0;
      }

      const vid = p5.createVideo(url, () => {
        internal.videoDuration = vid.duration();
        vid.volume(0);
        vid.loop();   // 🔥 videoen spiller/looper nu af sig selv
        vid.hide();   // skjul HTML-videoelementet
        URL.revokeObjectURL(url);
      });

      vid.volume(0);
      vid.hide();

      internal.sourceVideo = vid;
      controls.useVideo = true;
    }}
  />
</label>



		<TextInput
			name="text"
			label="text (used when no image / use image is off)"
			value={controls.text}
			onChange={(value) => {
				controls.text = value;
			}}
		/>

		<RangeInput
			label="font size (px)"
			min={40}
			max={260}
			step={5}
			value={controls.fontSize}
			onChange={(value) => {
				controls.fontSize = value;
			}}
		/>

		<RangeInput
			label="dot size (px)"
			min={4}
			max={60}
			step={1}
			value={controls.dotSize}
			onChange={(value) => {
				controls.dotSize = value;
			}}
		/>

		<RangeInput
			label="grid spacing"
			min={4}
			max={40}
			step={1}
			value={controls.gridStep}
			onChange={(value) => {
				controls.gridStep = value;
			}}
		/>

		<RangeInput
			label="blur amount"
			min={0}
			max={20}
			step={0.5}
			value={controls.blurAmount}
			onChange={(value) => {
				controls.blurAmount = value;
			}}
		/>


		<TextInput
			name="dot-color"
			label="dot color (hex)"
			value={controls.dotColor}
			onChange={(value) => {
				controls.dotColor = value;
			}}
		/>

		<TextInput
			name="bg-color"
			label="background color (hex)"
			value={controls.bgColor}
			onChange={(value) => {
				controls.bgColor = value;
			}}
		/>
	</Folder>
);

export { Sketch };
