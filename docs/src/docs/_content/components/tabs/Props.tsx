import { Tabs, TabsList, TabsTrigger, TabsContent } from "@bolerish/ui/tabs";

const slideExample = (slide: boolean) => (
  <Tabs defaultValue="overview" slide={slide}>
    <TabsList aria-label="Project views">
      <TabsTrigger value="overview">Overview</TabsTrigger>
      <TabsTrigger value="activity">Activity</TabsTrigger>
      <TabsTrigger value="members">Members</TabsTrigger>
    </TabsList>
    <TabsContent value="overview">Project overview</TabsContent>
    <TabsContent value="activity">Recent activity</TabsContent>
    <TabsContent value="members">People in this project</TabsContent>
  </Tabs>
);
export const propExamples = {
  slide: { true: slideExample(true), false: slideExample(false) },
  variant: {
    segmented: (
      <Tabs defaultValue="overview" variant="segmented">
        <TabsList aria-label="Project views">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">Project overview</TabsContent>
        <TabsContent value="activity">Recent activity</TabsContent>
      </Tabs>
    ),
    underline: (
      <Tabs defaultValue="overview" variant="underline">
        <TabsList aria-label="Project views">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">Project overview</TabsContent>
        <TabsContent value="activity">Recent activity</TabsContent>
      </Tabs>
    ),
  },
};
export default function Props() {
  return (
    /* @example-start */
    propExamples["variant"]["segmented"]
    /* @example-end */
  );
}
