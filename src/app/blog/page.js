import React from "react";
import { connection } from "next/server";
import { PageHead, Section, CtaBand } from "@/components/Shared";
import { Button } from "@/components/ui/Button";
import { readDb } from "@/lib/store";
import BlogList from "./BlogList";

export const metadata = { title: "Blog" };

export default async function Blog() {
  await connection();
  const { cms } = await readDb();
  return (
    <>
      <PageHead kicker="Blog" title="Parts and car care." sub="Practical notes on buying parts and looking after your car." />
      <Section>
        <BlogList posts={cms.blog} />
      </Section>
      <CtaBand title="Have a question for us?">
        <Button variant="black" href="/contact">Contact us</Button>
      </CtaBand>
    </>
  );
}
