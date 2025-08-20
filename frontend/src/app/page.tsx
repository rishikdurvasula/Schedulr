'use client';
import { ApolloProvider, gql, useMutation } from "@apollo/client";
import { apollo } from "../lib/apollo-client";
import { useMemo, useState } from "react";
import PreferencesForm, { Prefs } from "../components/PreferencesForm";
import CoursePicker from "../components/CoursePicker";
import ScheduleGrid from "../components/ScheduleGrid";

const GENERATE = gql`
  mutation Run($input: GenerateInput!) {
    generate(input: $input) {
      tookMs
      schedules {
        id
        name
        sections { id courseId days start end building room }
      }
    }
  }
`;

function Inner() {
  const [courseIds, setCourseIds] = useState<number[]>([1,2]);
  const [result, setResult] = useState<any>(null);
  const [run, { loading }] = useMutation(GENERATE);

  const onGenerate = async (prefs: Prefs) => {
    const { data } = await run({ variables: { input: { courseIds, prefs } } });
    setResult(data?.generate);
  };

  const took = result?.tookMs ?? null;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-semibold">Schedulr</h1>
      <div className="grid md:grid-cols-3 gap-4">
        <CoursePicker onChange={setCourseIds} />
        <PreferencesForm onSubmit={onGenerate} loading={loading} />
        <div className="rounded-2xl border bg-white shadow-sm p-4">
          <h3 className="font-medium mb-2">Status</h3>
          <p className="text-sm text-gray-600">
            {loading ? "Generating…" : took !== null ? `Took ${took} ms` : "Waiting to generate"}
          </p>
        </div>
      </div>

      {result && (
        <div className="grid gap-6">
          {result.schedules.map((s:any)=> <ScheduleGrid key={s.id} schedule={s} />)}
        </div>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <ApolloProvider client={apollo}>
      <Inner />
    </ApolloProvider>
  );
}
