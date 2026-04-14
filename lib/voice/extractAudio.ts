import ffmpeg from 'fluent-ffmpeg'
import { promises as fs } from 'fs'
import { randomUUID } from 'crypto'
import path from 'path'

// Use system ffmpeg. Override via FFMPEG_PATH env var for production deployments.
if (process.env.FFMPEG_PATH) {
  ffmpeg.setFfmpegPath(process.env.FFMPEG_PATH)
}

export async function extractAudio(videoUrl: string): Promise<{
  audioPath: string
  cleanup: () => Promise<void>
}> {
  const id = randomUUID()
  const videoPath = path.join('/tmp', `${id}.mp4`)
  const audioPath = path.join('/tmp', `${id}.mp3`)

  // Download video to /tmp
  const response = await fetch(videoUrl)
  if (!response.ok) {
    throw new Error(`Failed to download video: ${response.status} ${response.statusText}`)
  }
  const buffer = Buffer.from(await response.arrayBuffer())
  await fs.writeFile(videoPath, buffer)

  // Extract audio with ffmpeg
  await new Promise<void>((resolve, reject) => {
    ffmpeg(videoPath)
      .noVideo()
      .audioCodec('libmp3lame')
      .audioFrequency(44100)
      .audioChannels(1)        // mono — ElevenLabs works best with mono
      .audioFilters('highpass=f=80,lowpass=f=10000')  // basic noise reduction
      .output(audioPath)
      .on('end', () => resolve())
      .on('error', (err) => reject(new Error(`FFmpeg error: ${err.message}`)))
      .run()
  })

  // Remove the downloaded video — keep only the mp3
  await fs.unlink(videoPath)

  async function cleanup() {
    try {
      await fs.unlink(audioPath)
    } catch {
      // Already deleted or never existed — safe to ignore
    }
  }

  return { audioPath, cleanup }
}
