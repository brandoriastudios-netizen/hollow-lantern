import StoryEditorForm from "@/components/StoryEditorForm";
export default async function EditStoryPage({params}:{params:Promise<{id:string}>}){return <StoryEditorForm storyId={(await params).id}/>}
