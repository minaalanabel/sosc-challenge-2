import Placeholder from '../components/Placeholder'

export default function PlaygroundPage() {
  return (
    <Placeholder
      piece={5}
      points={[
        'Practice conflicts: same line, edit vs delete, and side-by-side edits',
        'Choose keep current, keep incoming or keep both for each conflict',
        'Finish the merge with a commit, and see why the conflict happened',
      ]}
    />
  )
}
