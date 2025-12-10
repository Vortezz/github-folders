/*
MIT License

Copyright (c) 2025 Vortezz

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
 */
const UNCATEGORIZED = "uncategorized";
const GITHUB_FOLDER_ELEMENT = "github-folders-element";
const SUFFIX_CPY = "-cpy";
const REPOSITORY_LIST_ELEMENT_ID = ":Rl1d:-list-view-container";

function groupProjects(projects) {
	const response = {
		"uncategorized": [],
	};

	for (const project of projects) {
		const parts = project.parts;
		if (parts.length === 1) {
			response[UNCATEGORIZED].push({
				name: project.name,
				element: project.element,
			});

			continue;
		}

		const part = parts[0];
		const newParts = parts.slice(1);

		if (!response[part]) {
			response[part] = [];
		}

		response[part].push({
			name: project.name,
			element: project.element,
			parts: newParts,
		});
	}

	for (const resp in response) {
		if (resp === UNCATEGORIZED) {
			continue;
		}

		response[resp] = groupProjects(response[resp]);
	}

	return response;
}

function addElements(fullKey, parent, groupedView) {
	for (const key in groupedView) {
		if (key === UNCATEGORIZED) {
			continue;
		}

		const value = groupedView[key];

		const element = document.createElement("div");

		element.innerHTML = `<div class="folder-title">
	<button type="button" class="prc-SegmentedControl-Button-ojWXD prc-SegmentedControl-IconButton-O80Eh" aria-current="false">
		<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"  
			fill="#ffffff" viewBox="0 0 24 24" >
			<!--Boxicons v3.0.6 https://boxicons.com | License  https://docs.boxicons.com/free-->
			<path d="m12 15.41 5.71-5.7-1.42-1.42-4.29 4.3-4.29-4.3-1.42 1.42z"></path>
		</svg>
	</button>
	<h4>${key}</h4>
</div>
<ul></ul>`;

		element.classList.add(GITHUB_FOLDER_ELEMENT);

		parent.appendChild(element);

		const ulElement = element.getElementsByTagName("ul")[0];
		ulElement.style.marginLeft = "16px";

		const svg = element.children[0].children[0].children[0];
		svg.addEventListener("click", (e) => {
			if (ulElement.style.visibility === "hidden") {
				ulElement.style.visibility = "visible";
				ulElement.style.display = "block";
				svg.style.transform = "rotate(0deg)";
			} else {
				ulElement.style.visibility = "hidden";
				ulElement.style.display = "none";
				svg.style.transform = "rotate(180deg)";
			}
		});

		addElements(fullKey + "-" + key, ulElement, value);
	}

	for (const uncategorized of groupedView[UNCATEGORIZED]) {
		const node = uncategorized.element.cloneNode(true);

		node.id = node.id + SUFFIX_CPY;

		node.style.display = "grid";
		node.style.visibility = "visible";

		node.classList.add(GITHUB_FOLDER_ELEMENT);

		const spanElement = getSpanElement(node);
		const parts = spanElement.textContent.split("-");

		spanElement.textContent = parts[parts.length - 1];

		parent.appendChild(node);
	}
}

function getSpanElement(element) {
	const headingElement = element.children[0];
	const h4Element = headingElement.children[0];
	const aElement = h4Element.children[0];

	return aElement.children[0];
}

function addFolders() {
	const repositoriesListElement = document.getElementById(REPOSITORY_LIST_ELEMENT_ID);

	const list = repositoriesListElement.children[2];

	repositoriesListElement.parentElement.style.border = "0 solid";

	const listElements = [];

	for (const element of list.children) {
		const spanElement = getSpanElement(element);

		const name = spanElement.innerText;
		const parts = name.split("-");
		listElements.push({
			name: name,
			parts: parts,
			element: element,
		});

		element.style.display = "none";
		element.style.visibility = "hidden";

		const shortName = parts[parts.length - 1];
		spanElement.id = name;

		const observer = new MutationObserver(mutationList => {
			for (const mutation of mutationList) {
				if (mutation.type === "attributes") {
					const realElement = document.getElementById(element.id + SUFFIX_CPY);
					realElement.innerHTML = element.innerHTML;
					realElement.style.display = "grid";
					realElement.style.visibility = "visible";

					const localSpanElement = getSpanElement(realElement);

					localSpanElement.innerText = `${shortName}`;
				}
			}
		});

		observer.observe(element, {
			attributes: true
		});
	}

	const styleElement = document.createElement("style");
	styleElement.innerHTML = `
		.folder-title {
			font-weight: var(--base-text-weight-medium);
			font-size: var(--text-body-size-large);
			border-bottom: var(--borderWidth-thin) solid;
			border-bottom-color: var(--borderColor-muted);
			height: 48px;
			display: flex;
			align-items: center;
  			gap: 8px;
  			transition: transform 0.2s ease-in-out;
		}
	`;

	document.head.appendChild(styleElement);

	const groupedListElements = groupProjects(listElements);

	addElements("", list, groupedListElements);
}

function removeFolders() {
	const repositoriesListElement = document.getElementById(REPOSITORY_LIST_ELEMENT_ID);

	const elements = document.querySelectorAll("." + GITHUB_FOLDER_ELEMENT);
	const list = repositoriesListElement.children[2];

	for (const child of elements) {
		if (child.parentElement === list) {
			list.removeChild(child);
		}
	}
}

let previousUrl = "";

function setup() {
	if (window.location.href !== previousUrl) {
		previousUrl = window.location.href;

		console.log(previousUrl + " " + previousUrl.match(/.*\/orgs\/.*\/repositories.*/));
		if (previousUrl.match(/.*\/orgs\/.*\/repositories.*/) === null) {
			return;
		}

		const interval = setInterval(() => {
			const repositoriesListElement = document.getElementById(REPOSITORY_LIST_ELEMENT_ID);

			if (repositoriesListElement === null) {
				return;
			}

			clearInterval(interval);

			removeFolders();

			addFolders();
		}, 50);
	}
}

const observer = new MutationObserver(function (mutations) {
	setup();
});
const config = {subtree: true, childList: true};

observer.observe(document, config);

setup();