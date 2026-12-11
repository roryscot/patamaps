use napi::{Error, Result};
use napi_derive::napi;
use patamaps_core::{
    model::{parse, GraphDocument, RelationPack},
    CheckedGraph, Direction,
};
use serde::Serialize;

fn input<T: serde::de::DeserializeOwned>(json: &str) -> Result<T> {
    parse(json.as_bytes()).map_err(|error| Error::from_reason(error.to_string()))
}

fn json<T: Serialize + ?Sized>(value: &T) -> Result<String> {
    serde_json::to_string(value).map_err(|error| Error::from_reason(error.to_string()))
}

fn checked(document: GraphDocument, packs: Vec<RelationPack>) -> Result<CheckedGraph> {
    CheckedGraph::check(document, packs).map_err(|error| {
        let issues = serde_json::to_string(error.issues()).unwrap_or_else(|_| "[]".into());
        Error::from_reason(format!("PATAMAPS_CHECK:{issues}"))
    })
}

#[napi]
pub struct NativeGraph {
    graph: CheckedGraph,
}

#[napi]
impl NativeGraph {
    #[napi(constructor)]
    pub fn new(document: String, packs: String) -> Result<Self> {
        Ok(Self {
            graph: checked(input(&document)?, input(&packs)?)?,
        })
    }

    #[napi]
    pub fn digest(&self) -> String {
        self.graph.digest().to_owned()
    }
    #[napi]
    pub fn document(&self) -> Result<String> {
        json(self.graph.document())
    }
    #[napi]
    pub fn issues(&self) -> Result<String> {
        json(self.graph.issues())
    }
    #[napi]
    pub fn entity(&self, id: String) -> Result<String> {
        json(&self.graph.entity(&id))
    }
    #[napi]
    pub fn mapping(&self, id: String) -> Result<String> {
        json(&self.graph.mapping(&id))
    }
    #[napi]
    pub fn relation(&self, id: String) -> Result<String> {
        json(&self.graph.relation(&id))
    }
    #[napi]
    pub fn incident(&self, id: String) -> Result<String> {
        json(&self.graph.incident(&id).collect::<Vec<_>>())
    }
    #[napi]
    pub fn mappings_for_relation(&self, relation: String) -> Result<String> {
        json(
            &self
                .graph
                .mappings_for_relation(&relation)
                .collect::<Vec<_>>(),
        )
    }
    #[napi]
    pub fn trace(
        &self,
        start: String,
        direction: String,
        depth: u32,
        relations: Vec<String>,
    ) -> Result<String> {
        let direction = match direction.as_str() {
            "incoming" => Direction::Incoming,
            "outgoing" => Direction::Outgoing,
            "both" => Direction::Both,
            _ => {
                return Err(Error::from_reason(
                    "direction must be incoming, outgoing, or both",
                ))
            }
        };
        let visits = self
            .graph
            .trace(&start, direction, depth as usize, &relations)
            .map_err(|error| Error::from_reason(error.to_string()))?;
        json(&visits)
    }
    #[napi]
    pub fn replace(&self, document: String) -> Result<NativeGraph> {
        Ok(Self {
            graph: checked(input(&document)?, self.graph.packs().to_vec())?,
        })
    }
}
