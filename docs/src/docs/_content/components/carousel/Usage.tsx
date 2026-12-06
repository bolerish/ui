import { spacingVars } from "@bolerish/tokens/semantic.stylex";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@bolerish/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "@bolerish/ui/carousel";
import { Paragraph } from "@bolerish/ui/paragraph";
export default function Usage() {
  return (
    <div style={{ width: "100%", maxWidth: "28rem", padding: spacingVars.space12 }}>
      {/* @example-start */}
      <Carousel aria-label="Featured cards">
        <CarouselContent>
          <CarouselItem>
            <Card>
              <CardHeader>
                <CardTitle>Card Title</CardTitle>
                <CardDescription>Card Description</CardDescription>
              </CardHeader>
              <CardContent>
                <Paragraph>CardContent</Paragraph>
              </CardContent>
              <CardFooter>
                <Paragraph>CardFooter</Paragraph>
              </CardFooter>
            </Card>
          </CarouselItem>
          <CarouselItem>
            <Card>
              <CardHeader>
                <CardTitle>Card Title</CardTitle>
                <CardDescription>Card Description</CardDescription>
              </CardHeader>
              <CardContent>
                <Paragraph>CardContent</Paragraph>
              </CardContent>
              <CardFooter>
                <Paragraph>CardFooter</Paragraph>
              </CardFooter>
            </Card>
          </CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
      {/* @example-end */}
    </div>
  );
}
